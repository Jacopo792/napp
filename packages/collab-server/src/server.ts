/* The collaboration server.
 *
 * One WebSocket endpoint, one note per document name. It does three things and
 * nothing else: decide whether a connection may open a note, hand that
 * connection the note's Yjs document, and write the document back when it
 * actually changes.
 *
 * It is not a second source of truth. Authorisation is Supabase's, read
 * through the caller's own token so row level security answers exactly as it
 * answers the browser — and it is read again and again, not once at the
 * handshake, because a socket outlives a membership. `authorize.ts` is that
 * single answer; every hook below asks it rather than deciding anything.
 *
 * Awareness — cursors, selections, who is on the page — passes through, is
 * never stored, and never carries what a browser says about who it is.
 *
 * Configuration arrives as an argument rather than out of `process.env`, which
 * is what lets the tests stand two of these up against one Redis and drive
 * real clients through both. */
import { Redis } from "@hocuspocus/extension-redis";
import { Connection, Server, type Extension } from "@hocuspocus/server";
import { createClient } from "@supabase/supabase-js";
import IORedis from "ioredis";
import type { IncomingMessage, ServerResponse } from "node:http";
import { setTimeout, clearTimeout } from "node:timers";
import * as Y from "yjs";
import { revertIfBroken } from "@notes-app/core/editor/writeLocks.ts";
import { importImage } from "./importImage.ts";
import { linkPreview } from "./linkPreview.ts";
import { giphyCategories, giphyMedia, giphySearch } from "./giphy.ts";
import { withoutHiddenPresence } from "./hiddenPresence.ts";
import { PROBE_MS, probeSupabase } from "./health.ts";
import { noteIdOf, originAllowed } from "./access.ts";
import { createAuthorizer, supabaseLookup, type Authorizer } from "./authorize.ts";
import { loadDocument, storeDocument } from "./documents.ts";
import { versionKeeper } from "./versions.ts";

export interface CollaborationConfig {
  supabaseUrl: string;
  publishableKey: string;
  serviceRoleKey: string;
  allowedOrigins: string[];
  port: number;
  /** The exact source revision running here; absent for ordinary local dev. */
  revision?: string | null;
  /** How long a burst of keystrokes is gathered before it becomes one save. */
  debounce?: number;
  /** How long an authorisation answer is trusted before the archive is asked
   *  again. This is the delay between losing access and being cut off. */
  authorizationTtl?: number;
  /** How often the server asks a connected client for a fresh access token.
   *  Each answer is a full, uncached authorisation. */
  tokenRefresh?: number;
  /** The bus between instances. Without it this process is on its own, which
   *  is correct for one instance and wrong for two. */
  redisUrl?: string;
  /** Names this instance on that bus. */
  instanceName?: string;
  /** The longest stretch of writing one version covers. Ten minutes. */
  versionStretch?: number;
  /** GIPHY's API key. Absent, the chat offers no GIFs. */
  giphyKey?: string;
}

/** Answer a probe and stop Hocuspocus from handling the request itself. A
 *  falsy throw is its way of saying "already answered". */
function respond(
  response: {
    writeHead(status: number, headers: Record<string, string>): void;
    end(body: string): void;
  },
  status: number,
  body: Record<string, unknown>,
): never {
  response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
  response.end(JSON.stringify(body));
  throw null;
}

/** Every dependency probe is bounded, so an unreachable backend answers the
 *  probe with "not ready" rather than making the platform wait on a socket
 *  that will never reply. */
async function within<T>(work: PromiseLike<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.resolve(work).catch(() => null),
      new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), PROBE_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export interface Context {
  userId: string;
  noteId: string;
  archiveId: string;
  /** The nickname the archive holds, not one a browser offered. */
  name: string;
  color: string;
  /** The most recent token this connection proved itself with. Kept so an
   *  update can be revalidated without asking the client mid-keystroke. */
  token: string;
  /** When this connection opened this note. Stamped once, in `onAuthenticate`,
   *  and broadcast with the awareness identity so every reader is told the
   *  same time rather than the moment their own tab happened to notice. */
  since: string;
}

/* What has to be taken back after the message in flight is applied: the
 * inverse of an update that broke a passage somebody else holds.
 *
 * A note nobody has locked a passage of stores nothing: `revertIfBroken` walks
 * the document once, finds no foreign lock and answers null. Keyed by
 * connection because it is about the message in flight and nothing else. */
const reverts = new WeakMap<object, Uint8Array>();

/* When each connection last proved it may still be here. Asking for a token is
   only a request: a client that never answers would otherwise keep receiving a
   note it has been removed from. */
const proved = new WeakMap<object, number>();

/* Whom each connection's account may not see, read as that account; absent
   until the first answer, which hides every other person meanwhile. */
const hiddenFor = new WeakMap<object, ReadonlySet<string>>();

/* Every message to a client leaves through `Connection.send`, including the
   presence the constructor sends before any hook runs, so the filter sits on
   the prototype rather than on each connection. */
const plainSend = Connection.prototype.send;
Connection.prototype.send = function (this: Connection, message: Uint8Array) {
  const context = this.context as Partial<Context> | undefined;
  const visible = withoutHiddenPresence(
    message,
    hiddenFor.get(this) ?? null,
    context?.userId ?? "",
  );
  if (visible) plainSend.call(this, visible);
};

/* A Supabase access token is about a kilobyte. Anything far past that is not
   one, and is not worth three round trips or a slot in the answer cache. */
const MAX_TOKEN = 4096;

function redisExtension(config: CollaborationConfig): Extension[] {
  if (!config.redisUrl) return [];
  return [
    new Redis({
      /* A fresh client per call: the extension keeps a publisher and a
         subscriber, and a subscribed ioredis connection accepts no commands. */
      createClient: () =>
        new IORedis(config.redisUrl as string, {
          maxRetriesPerRequest: null,
          // Redis is the bus, never the record. If it is briefly away the
          // instance keeps serving its own clients and rejoins on its own;
          // what is already in Postgres is untouched either way.
          enableOfflineQueue: true,
          lazyConnect: false,
        }),
      identifier: config.instanceName ?? `notes-collab-${process.pid}`,
      prefix: "notes-collab",
    }) as unknown as Extension,
  ];
}

export function createCollaborationServer(config: CollaborationConfig): Server<Context> {
  /* The only holder of the service role in the whole system. It persists what
     an already-granted connection wrote; it never decides who may write. */
  const service = createClient(config.supabaseUrl, config.serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const versions = versionKeeper(service, config.versionStretch);

  /** The caller, as Postgres sees them. */
  const asCaller = (token: string) =>
    createClient(config.supabaseUrl, config.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } },
    });

  /* A failed read keeps the previous answer; the next token sync asks again. */
  const refreshHidden = async (connection: {
    context: Context;
    send(message: Uint8Array): void;
  }) => {
    const { data, error } = await asCaller(connection.context.token).rpc("hidden_people");
    if (error || !Array.isArray(data)) return;
    const first = !hiddenFor.has(connection);
    hiddenFor.set(connection, new Set(data as string[]));
    // Hocuspocus keeps this private; it resends the presence the filter held back.
    if (first) (connection as unknown as { sendCurrentAwareness(): void }).sendCurrentAwareness();
  };

  /* The bus, asked whether it is there. `null` means this deployment has no
     bus at all, which is correct for a single instance and must not be
     reported as unready.

     A client per probe rather than a pooled one: readiness runs every few
     seconds, connect-ping-quit costs a round trip, and nothing is left holding
     the event loop open when the server is destroyed — which is what a
     long-lived probe client would do to every test in this directory.
     ponytail: per-probe client; pool it if readiness ever becomes a hot path. */
  async function probeRedis(): Promise<boolean | null> {
    if (!config.redisUrl) return null;
    const client = new IORedis(config.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy: () => null,
    });
    /* A refused connection is the answer this probe wanted, not an unhandled
       error event on the way to it. */
    client.on("error", () => undefined);
    const answered = await within(
      client
        .connect()
        .then(() => client.ping())
        .then((reply) => reply === "PONG"),
    );
    client.disconnect();
    return answered === true;
  }

  const authorize: Authorizer = createAuthorizer(supabaseLookup(asCaller), {
    ttl: config.authorizationTtl ?? 5000,
  });
  const tokenRefresh = config.tokenRefresh ?? 60_000;
  let readinessState: string | null = null;
  /* Readiness costs a database query and a Redis connection, and anybody can
     ask. One answer serves everybody who asks within five seconds. */
  let readiness: {
    at: number;
    probe: Promise<[Awaited<ReturnType<typeof probeSupabase>>, boolean | null]>;
  } | null = null;
  let importing = 0;
  let previewing = 0;
  let giphying = 0;

  /** CORS for the app's own origins, then: is the bearer a member of the
   *  archive named in `?archive=`? Answers and stops the request when not.
   *  Row level security decides: a caller sees a membership row only of an
   *  archive they belong to. */
  async function memberOfArchive(
    request: IncomingMessage,
    response: ServerResponse,
    url: URL,
    signIn: string,
  ): Promise<void> {
    const origin = request.headers.origin;
    if (!originAllowed(origin, config.allowedOrigins))
      return respond(response, 403, { error: "Origin refused" });
    response.setHeader("Access-Control-Allow-Origin", origin!);
    response.setHeader("Vary", "Origin");
    response.setHeader("Access-Control-Allow-Headers", "authorization");
    response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    if (request.method === "OPTIONS") {
      response.writeHead(204);
      response.end();
      throw null;
    }
    if (request.method !== "GET") return respond(response, 405, { error: "Method refused" });
    const archiveId = url.searchParams.get("archive") ?? "";
    const token = request.headers.authorization?.replace(/^Bearer /, "") ?? "";
    if (!/^[0-9a-f-]{36}$/i.test(archiveId) || !token || token.length > MAX_TOKEN)
      return respond(response, 401, { error: signIn });
    const member = await asCaller(token)
      .from("archive_members")
      .select("archive_id")
      .eq("archive_id", archiveId)
      .limit(1);
    if (member.error || !member.data?.length)
      return respond(response, 403, { error: "Not a member of this archive" });
  }

  return new Server<Context>({
    port: config.port,
    name: config.instanceName ?? "notes-collab",
    quiet: true,
    /* A save is a database transaction: batch a burst of keystrokes into one,
       but never let a long unbroken session go unsaved.

       It was 2000, and that number is most of what "editing a note is very
       slow" is. Nothing about an edit is visible to the other member — or in
       your own list, where the stamp and the ordering live — until this has
       fired, the projection has landed in Postgres and Realtime has said so. Two
       seconds of it was the debounce alone.

       1000 halves that for one more write per second of unbroken typing, which
       for an archive built for two people is not a number worth protecting. The
       client coalesces its end of it, so the extra announcements cost one
       snapshot read between them rather than one each. */
    debounce: config.debounce ?? 1000,
    maxDebounce: 10000,
    // Handled by the caller, so the flush can be awaited and logged.
    stopOnSignals: false,
    /* ws allows 100 MiB a frame by default. Pictures live in Storage, so a
       note's whole state is far below this. */
    websocketOptions: { maxPayload: 16 * 1024 * 1024 },
    extensions: redisExtension(config),

    /* Refused before the WebSocket exists at all. `onConnect` below is the
       same check one layer in, for a socket that reached a document by another
       route; this one keeps a foreign page from holding a connection open. A
       falsy throw is Hocuspocus's way of saying "handled, do not upgrade". */
    async onUpgrade({ request, socket }) {
      if (!originAllowed(request.headers.origin, config.allowedOrigins)) {
        socket.write("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
        socket.destroy();
        throw null;
      }
    },

    async onConnect({ requestHeaders }) {
      if (!originAllowed(requestHeaders.get("origin"), config.allowedOrigins)) {
        throw new Error("This origin may not connect");
      }
    },

    async onAuthenticate({ documentName, token, connectionConfig }) {
      const noteId = noteIdOf(documentName);
      if (!noteId) throw new Error("That is not a note");
      if (token.length > MAX_TOKEN) throw new Error("Sign in again");

      const answer = await authorize(token, noteId, { fresh: true });
      if (!answer.allowed) throw new Error(answer.reason);

      connectionConfig.readOnly = answer.readOnly;
      return {
        userId: answer.identity.userId,
        noteId,
        archiveId: answer.archiveId,
        name: answer.identity.name,
        color: answer.identity.color,
        token,
        /* When this client opened *this note*, stamped once, here. The browser
           used to answer "in this note since" from the moment it first saw the
           peer in awareness, which is a fact about the reader rather than
           about the peer: open a note somebody has been writing in all evening
           and it said they arrived just now. One socket carries every note, so
           this hook runs per document subscription and the stamp is the note's,
           not the session's. */
        since: new Date().toISOString(),
      };
    },

    /* The handshake is a moment; a socket is an afternoon. Ask the client for a
       fresh token on a schedule, and treat every answer as a full
       authorisation — that is how a revoked member stops being connected
       without anybody having to reload. */
    async connected({ connection }) {
      proved.set(connection, Date.now());
      void refreshHidden(connection);
      /* `onClose` only queues a callback: a socket that closed while this
         async hook was still running never calls it, and the interval would
         outlive its connection — asking a dead socket forever and holding the
         process open. So it stops itself once the token goes stale, and it
         never keeps the process alive on its own. */
      const timer = setInterval(() => {
        if (Date.now() - (proved.get(connection) ?? 0) > 2 * tokenRefresh) {
          clearInterval(timer);
          connection.close();
          return;
        }
        connection.requestToken();
      }, tokenRefresh);
      timer.unref();
      connection.onClose(() => clearInterval(timer));
    },

    async onTokenSync({ documentName, token, connection, connectionConfig }) {
      const noteId = noteIdOf(documentName);
      if (!noteId) return;

      const answer =
        token.length > MAX_TOKEN ? null : await authorize(token, noteId, { fresh: true });
      /* A different account's token is not a renewal of this connection. */
      if (!answer?.allowed || answer.identity.userId !== connection.context.userId) {
        connection.close();
        return;
      }
      proved.set(connection, Date.now());
      connection.context.token = token;
      void refreshHidden(connection);
      connection.readOnly = answer.readOnly;
      connectionConfig.readOnly = answer.readOnly;
    },

    /* Before anything is applied. The answer is cached for `authorizationTtl`,
       so this is a map lookup for all but one keystroke in a few seconds —
       and the flag it sets is read by the receiver on this very message, so a
       demotion takes effect on the update that arrives after it. */
    async beforeHandleMessage({ connection, context, documentName }) {
      const noteId = noteIdOf(documentName);
      if (!noteId || !context?.token) return;

      const answer = await authorize(context.token, noteId);
      if (!answer.allowed) {
        connection.close();
        throw new Error(answer.reason);
      }
      connection.readOnly = answer.readOnly;
    },

    /* A passage the other member has taken back is the one boundary Postgres
       cannot hold: the mark lives inside a document both of them are entitled
       to write, so no policy will ever see it. It is held here instead, the
       only way a CRDT allows: the update is judged on its own, and if it broke
       a lock its exact inverse is applied once it has landed. */
    async beforeSync({ connection, context, document, type, payload }) {
      /* Step 1 asks for state; steps 2 and updates carry it. */
      if (type === 0 || connection.readOnly || !context?.userId) return;
      const revert = revertIfBroken(document, payload, context.userId);
      if (revert) reverts.set(connection, revert);
    },

    async afterHandleMessage({ connection, document }) {
      const revert = reverts.get(connection);
      if (!revert) return;
      reverts.delete(connection);
      Y.applyUpdate(document, revert);
    },

    /* Nothing a browser says about who it is, is believed. The identity that
       reaches everybody else is the one the archive gave this server, and the
       colour is derived from the account id rather than chosen. */
    async beforeHandleAwareness({ states, context }) {
      if (!context) return;
      for (const [clientId, state] of states) {
        if (!state) continue;
        states.set(clientId, {
          ...state,
          user: {
            userId: context.userId,
            name: context.name,
            color: context.color,
            since: context.since,
          },
        });
      }
    },

    async onLoadDocument({ documentName, document }) {
      const noteId = noteIdOf(documentName)!;
      await loadDocument(service, noteId, document);
      versions.loaded(noteId, document);
      return document;
    },

    /* Who wrote what is known here and nowhere else: an update that came in
       over a connection was authorised as that connection's account. */
    async onChange({ documentName, connection }) {
      const context = connection?.context;
      if (!connection || connection.readOnly || !context?.userId || !context.archiveId) return;
      versions.touched(noteIdOf(documentName)!, context.archiveId, context.userId);
    },

    async onStoreDocument(payload) {
      const { documentName, document, instance } = payload;
      const noteId = noteIdOf(documentName)!;
      try {
        await storeDocument(service, noteId, document);
      } catch (error) {
        /* Hocuspocus logs a failed save and never tries again; if the writer
           then stops typing, the edit lives only in this process. Queue the
           save again so it lands once the database is back. */
        instance.storeDocumentHooks(document, payload);
        throw error;
      }
      await versions.settle(noteId, document);
    },

    async beforeUnloadDocument({ documentName, document }) {
      await versions.settle(noteIdOf(documentName)!, document, true);
    },

    /* Two probes, and the difference between them is the whole point.
       `/healthz` is liveness: this process is up and its event loop is
       turning. It must never consult a dependency, or a Supabase outage
       restarts every instance for a fault that is not theirs.
       `/readyz` is readiness: every backend this process needs to serve a
       document answered within `PROBE_MS`. Render takes an unready instance
       out of rotation and leaves it running, which is the correct response to
       a database that is briefly away. */
    async onRequest({ request, response }) {
      /* `//` and friends do not parse, and a throw here is an unhandled
         rejection that takes the whole process down. */
      const url = URL.parse(request.url ?? "/", "http://localhost");
      if (!url) return respond(response, 400, { error: "Bad request" });
      if (url.pathname === "/version") {
        return respond(response, 200, { revision: config.revision ?? null });
      }
      if (url.pathname === "/import-image") {
        const origin = request.headers.origin;
        if (!originAllowed(origin, config.allowedOrigins))
          return respond(response, 403, { error: "Origin refused" });
        response.setHeader("Access-Control-Allow-Origin", origin!);
        response.setHeader("Vary", "Origin");
        response.setHeader("Access-Control-Allow-Headers", "authorization");
        response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
        if (request.method === "OPTIONS") {
          response.writeHead(204);
          response.end();
          throw null;
        }
        if (request.method !== "GET") return respond(response, 405, { error: "Method refused" });
        const noteId = noteIdOf(url.searchParams.get("note") ?? "");
        const token = request.headers.authorization?.replace(/^Bearer /, "") ?? "";
        if (!noteId || !token || token.length > MAX_TOKEN)
          return respond(response, 401, { error: "Sign in to import images" });
        const access = await authorize(token, noteId, { fresh: true });
        if (!access.allowed || access.readOnly)
          return respond(response, 403, { error: "This note cannot be edited" });
        /* Each import buffers up to 20 MB. */
        if (importing >= 3) return respond(response, 429, { error: "Try again in a moment" });
        importing++;
        try {
          const image = await importImage(url.searchParams.get("url") ?? "");
          response.writeHead(200, {
            "content-type": image.type,
            "cache-control": "no-store",
            "x-content-type-options": "nosniff",
          });
          response.end(image.bytes);
        } catch {
          return respond(response, 422, {
            error: "Could not copy this image. Download it from the source and attach it.",
          });
        } finally {
          importing--;
        }
        throw null;
      }
      /* A link's card, for a member about to send it in their archive's
         chat. Read here so no reader's address reaches the site. */
      if (url.pathname === "/link-preview") {
        await memberOfArchive(request, response, url, "Sign in to preview links");
        if (previewing >= 6) return respond(response, 429, { error: "Try again in a moment" });
        previewing++;
        const preview = await linkPreview(url.searchParams.get("url") ?? "")
          .catch(() => undefined)
          .finally(() => previewing--);
        if (preview === undefined)
          return respond(response, 422, { error: "Could not read this page" });
        if (!preview) return respond(response, 404, { error: "This page has no preview" });
        return respond(response, 200, { ...preview });
      }
      /* GIFs and stickers for a member's chat: search and trending, then the
         pictures themselves, so neither the key nor a reader's address
         reaches GIPHY from a client. */
      if (
        url.pathname === "/giphy" ||
        url.pathname === "/giphy/media" ||
        url.pathname === "/giphy/categories"
      ) {
        await memberOfArchive(request, response, url, "Sign in to find GIFs");
        if (!config.giphyKey) return respond(response, 503, { error: "GIFs are not set up" });
        if (giphying >= 12) return respond(response, 429, { error: "Try again in a moment" });
        giphying++;
        try {
          if (url.pathname === "/giphy/categories") {
            return respond(response, 200, { categories: await giphyCategories(config.giphyKey) });
          }
          if (url.pathname === "/giphy") {
            const found = await giphySearch(config.giphyKey, {
              type: url.searchParams.get("type") === "sticker" ? "sticker" : "gif",
              query: url.searchParams.get("q") ?? "",
              offset: Number(url.searchParams.get("offset")) || 0,
            });
            return respond(response, 200, { ...found });
          }
          const media = await giphyMedia(url.searchParams.get("id") ?? "");
          response.writeHead(200, {
            "content-type": media.type,
            "cache-control": "private, max-age=86400",
            "x-content-type-options": "nosniff",
          });
          response.end(media.bytes);
          throw null;
        } catch (reason) {
          if (reason === null) throw reason;
          return respond(response, 502, { error: "GIPHY is not answering" });
        } finally {
          giphying--;
        }
      }
      if (request.url === "/healthz") {
        return respond(response, 200, { status: "ok" });
      }
      if (request.url === "/readyz") {
        if (!readiness || Date.now() - readiness.at > 5000)
          readiness = {
            at: Date.now(),
            probe: Promise.all([probeSupabase(service), probeRedis()]),
          };
        const [supabaseProbe, redisOk] = await readiness.probe;
        const checks = { supabase: supabaseProbe.ok, redis: redisOk };
        const ready = checks.supabase && checks.redis !== false;
        const state = ready ? "ready" : `unavailable: ${JSON.stringify(checks)}`;
        if (state !== readinessState) {
          if (!ready)
            console.warn(`readiness ${state}; supabase: ${supabaseProbe.failure ?? "ok"}`);
          else if (readinessState !== null) console.info("readiness recovered");
          readinessState = state;
        }
        return respond(response, ready ? 200 : 503, {
          status: ready ? "ok" : "unavailable",
          checks,
        });
      }
    },
  });
}
