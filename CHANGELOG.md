# Changelog

This file records user-visible changes and security-relevant architecture
changes. The commit history remains the detailed engineering record.

## 1.0.4 – 2026-12-25

### Changed

- Every account has every feature: groups of up to eight, any number of groups,
  books and theses, the whole version history and named versions. Groups that
  turned view only when a trial ended take edits again.
- One storage ceiling for everybody: 20 GB per account and 5 GB per group.

### Removed

- The Free and Plus plans, the trial and the plan row in Settings › Account,
  with Stripe checkout, the billing portal, the payment webhooks and the App
  Store purchase check.

## 1.0.3 – 2026-11-29

### Changed

- Settings rows are separate glass cards with their icon, and the card just
  changed briefly takes the accent colour.
- Settings show the signed-in person above a larger page title, with a Search
  settings button that opens Spotlight on them.
- The Account page uses the same cards as the rest of Settings.

## 1.0.2 – 2026-11-27

### Changed

- On a phone or small window the writing tools share the top row with the note
  actions when there is room.

### Fixed

- The sign-in and create-account forms scroll on short and narrow windows.
- The background image no longer flashes while the workspace loads or during
  an account switch.

Thanks to Lisa ([@dreamm222](https://github.com/dreamm222)) for this release.

## 1.0.1 – 2026-11-26

### Changed

- One Blur setting softens the background image across the whole window, with
  Unblur and Blur labels on its slider. Panes no longer add their own blur.
- In a narrow window the search field and the new note button share one row.

### Fixed

- Settings reports when a background image cannot be saved or removed.

Thanks to Lisa ([@dreamm222](https://github.com/dreamm222)) for this release.

## 1.0.0 – 2026-11-22

### Added

- Settings › Account brings together plan and trial status, sign-in details,
  policy links and account deletion.
- Free and Plus entitlements for group size, books, version history and Storage.
  The release adds Stripe checkout, billing portal and webhook support.
- New personal groups begin with an editable welcome note.
- Public illegal-content notices and an operator contact page. Reporting and
  blocking now reach shared notes, conversations and live presence.

### Changed

- Narrow editor panes keep the writing controls on one row at smaller widths.
  Notes switch with a short fade and detail sheets follow the window appearance.
- Newly uploaded attachments carry their source note. Shared file access and
  extracted PDF text follow the source note's permissions. Browser file
  previews are limited to PDFs.
- Future releases of the public code use FSL-1.1-ALv2. Earlier releases retain
  their original licenses.

### Fixed

- Undo and redo work after reopening a drawing on a note page. Removing the last
  stroke also clears its thumbnail in the note list.

## 0.9.81 – 2026-11-22

### Added

- When email confirmation is enabled, enter the eight-digit registration code
  in Napp, or confirm it in the browser from an older desktop version.
- Change the sign-in email or password in account settings.

## 0.9.80 – 2026-11-21

### Changed

- A first opening and Reset appearance land on Blush (light) instead of Fjord;
  a stored appearance is kept.
- The public account deletion, password-reset and policy pages stand on an
  opaque surface instead of the workspace wallpaper; the deletion form is a
  single column with a filled danger action.

### Fixed

- Windows: the caption strip is solid, with no backdrop blur over the wallpaper.

## 0.9.79 – 2026-11-19

### Added

- The archive's own sticker pack: members import still or animated pictures
  (PNG, WebP, GIF, JPEG, up to 4 MB) that only that archive's members see;
  only the member who added one removes it. Sending copies the picture beside
  the message. Migration `20261119010000_chat_sticker_pack`.
- GIF shelves before a search (Favorites, Trending and a word per mood), served
  by the collaboration server's cached `/giphy/categories`; GIPHY stickers move
  into the GIFs tab. Favourite stickers and GIFs, kept with the account.
- Send and receive sounds in the chat, with a switch in Settings › Chat.
- A face in a chat opens that person's profile.

### Changed

- Photos in a chat open full size over the app instead of in a new window.

### Fixed

- The app's animal stickers are no longer clipped at the top or sides.

## 0.9.78 – 2026-11-18

### Changed

- What's New shows stickers and the typing indicator in the general chat; the
  0.9.77 entry moves here with its new pictures.

## 0.9.77 – 2026-11-18

### Added

- Google Drive import on the web and desktop: Google Docs become editable
  notes, Sheets, Slides and PDFs private PDF attachments (Picker on the web,
  system browser with a PKCE loopback on desktop; per-file `drive.file` scope).
  The action appears only when the `VITE_GOOGLE_DRIVE_*` identifiers are set.
- A typing indicator in every chat: the writer's bubble with three dots and
  their animal peeking over it, sent as an ephemeral Realtime broadcast and
  never stored. Migration `20261118060000_chat_typing_channel`.

### Changed

- GIPHY pictures in a conversation no longer carry a "via GIPHY" caption; the
  picker keeps "Powered by GIPHY".

## 0.9.76 – 2026-11-18 (tagged, not released)

### Added

- Stickers and GIFs in every chat, sent as a message of their own. Eighteen
  die-cut stickers of the bubble animals are drawn by the client
  (`lib/stickers.ts`, shared with the phone); GIPHY GIFs and stickers come
  through the collaboration server (`/giphy`, `/giphy/media`, archive members
  only, key in `GIPHY_API_KEY` on the server alone) and are copied into
  `chat-media` as `<archive>/<message>.giphy.webp` when sent. Migration
  `20261118050000_chat_stickers` adds the `sticker` column.

## 0.9.75 – 2026-11-18

### Fixed

- Restoring a saved session now checks that the account is still a member of
  the saved archive. A device with two accounts could keep the other account's
  archive, so every read returned nothing and the list showed "Cannot coerce
  the result to a single JSON object". It now opens the account's first
  archive, or returns to sign-in when it has none; a missing archive during
  loading says so plainly.

## 0.9.74 – 2026-11-18

### Added

- Link previews in every chat. The collaboration server reads the first link's
  page (`/link-preview`, members of the archive only, public HTTPS addresses
  only, the same pinned-DNS fetch as image imports) and the sender keeps its
  title, description, site and picture with the message; the picture is copied
  into `chat-media` as `<archive>/<message>.link.<ext>`. Migration
  `20261118040000_chat_link_previews`.

## 0.9.73 – 2026-11-18

### Added

- The web and desktop chat can send photos and videos: a photo button beside
  the message field, paste and drop. Up to ten files of up to 100 MB each.
- Note chats carry photos and videos like the general chat, in the same private
  `chat-media` bucket, readable exactly when the comment is. Migration
  `20261118030000_note_chat_media`.

## 0.9.72 – 2026-11-18

### Fixed

- A book could leave a member on a page with no titlebar and no way out. A
  page that is not a chapter now keeps the book's titlebar.
- The shared manuscript option is removed. It kept the book in the first
  member's scope, but a note always belongs to its author
  (`keep_note_author`, 0.9.46), so other members' chapters disappeared and new
  ones were lost. Every book is now one each; a stored `manuscript` value is
  ignored, and existing chapters reappear in their author's book.
- A book opens on its first chapter instead of an empty desk with a "Begin the
  first chapter" button; an empty book of your own starts with Chapter 1.
- A dressed chat bubble is as wide as its words, or as its animal needs, rather
  than at least 80px or stretched to fit the sender's name beside the animal.

## 0.9.71 – 2026-11-18

### Added

- Photos and videos attached to general-chat messages are shown in the chat.
  They live in a private `chat-media` bucket readable only by people who can
  read the message. Migration `20261118020000_archive_chat_media`.

### Fixed

- Settings keeps an opaque sheet when the sidebar is translucent, instead of
  blurring the darkened window behind its sections.

## 0.9.70 – 2026-11-18

### Changed

- Chat names line up with the bubble's edge and sit beside the bubble's
  animal; reactions sit below the bubble instead of over its foot, and an
  animal never reaches into the line above.
- The chat button's badge counts unread general-chat messages and only note
  chats the reader can open (this scope, not the trash); opening the general
  chat marks it read.

### Security

- The general chat follows blocks (messages, reactions, new mentions) and its
  messages can be reported. A member who leaves or is erased is removed from
  general-chat mentions. Migration `20261118010000_archive_chat_safety`.

### Fixed

- Note placement writes only the columns that changed, so concurrent moves,
  pins and trash actions no longer overwrite one another.
- Chats load their newest 800 messages and newest reactions instead of the
  oldest rows under the API's 1,000-row cap.
- Formatting-only edits produce a history version.

- On macOS the window's corners are no longer rounded. A background picture
  reaches the window's edge, and the rounded border inside it left a square
  corner of picture outside the curve.

## 0.9.69 – 2026-11-17

### Added

- The general chat can talk about notes: "Discuss in chat" brings a selected
  passage in as a quote, and `#` names a note as a chip. Either one opens the
  note and shows the passage. Migration `20261117040000` adds
  `archive_messages.refs`, limited to notes of the same archive and fixed when
  a message is edited.
- Hovering over a message shows Reply. The full menu is on right-click.
- Settings groups Chat, Reading and Writing under "Notes and chat" ("Document
  and chat" in document archives).

### Fixed

- Opening a note's chat now clears its unread badge.
- The general chat opens and closes by scaling from where it was opened
  instead of animating a clip-path.
- The rail's chat and account menus use the in-app menu in the desktop app,
  where the native menu did not always open.

## 0.9.68 – 2026-11-17

### Fixed

- In the desktop app the chat sheet stuttered as it opened and closed: its
  shadow was blurred again on every frame. It is now drawn once.

## 0.9.67 – 2026-11-17

### Fixed

- The general chat opened as a narrow strip that snapped to full size; it now
  grows smoothly from the edge nearest the sidebar and closes back into it.
- Reactions popped in again every time a chat opened or was enlarged.

## 0.9.66 – 2026-11-17

### Added

- A general chat for everyone in the archive, opened from the chat in the
  sidebar beside the chats in notes. Migration `20261117030000` adds
  `archive_messages` and its reactions, with the note chat's access rules.
- Replies to a message, your own included. Migration `20261117020000` adds the
  message a reply answers.

### Changed

- A message's menu (right-click or ⋯) is the app's shared menu: Reply, React,
  Copy, Edit, Delete or Report.

### Fixed

- Right-clicking in the chat opened the note's menu.
- Sent messages could appear twice and bounce when realtime answered first;
  enlarging the chat replayed every arrival; editing widened the bubble; a
  scroll bar appearing shifted every message.

## 0.9.65 – 2026-11-17

### Fixed

- Opening Chat while the archive remark counter was subscribed could crash the
  app. Each reader now owns an independent realtime subscription.
- Maintenance patches retain the current What's New announcement and read state.

## 0.9.64 – 2026-11-17

### Added

- A chat beside each note, with passage replies, mentions, reactions, message
  editing and a larger conversation view.
- Settings > Chat: animal bubbles and six personal quick reactions. Migration
  `20261117010000` adds the bubble carried by each message.

### Changed

- Archive, person, note and folder sheets share a centered heading and concise
  details; Back from an archive sheet returns to Settings.
- Continuous corners, finer borders and quieter menu shadows throughout the
  web and desktop interface.

### Fixed

- Sending a message moves the conversation in one direction without bouncing;
  reaction pickers stay within the chat.
- Enforcing a passage lock takes back only the offending update and preserves
  concurrent changes from other writers.

## 0.9.63 – 2026-11-17

### Added

- An archive's maker can edit it from Settings > Archives (Edit opens its sheet).

### Changed

- Book: Write/Board and Edit/Pages fade through with the archive switch's
  timing; docked panels open on the travel beat instead of jolting the page.
- Switching archives fades the wallpaper with the screen.

### Fixed

- Rapid Write/Board switches could leave the chapter uneditable: a new view
  transition now skips the unfinished one.

## 0.9.62 – 2026-11-16

### Changed

- UI previews skip the first-launch ⌘K lesson.
- Opening animations no longer overshoot or brighten at the end (springy
  curve, late glass blur and menu shadow pop removed).
- Note and folder Info sheets are aligned in the light theme.
- Folder counts align with All notes; the folder ⋯ button is removed in
  favour of the right-click menu (also Shift+F10 / the context-menu key).
- The book toolbar drops Focus, Typewriter and Editing (suggested changes);
  the You/Partner switch matches the Write | Board segment.
- Usage lists every account with an email, including those not yet seen from
  an updated client. Migration `20261116020000`.

### Fixed

- Drawing controls ignored clicks in the desktop app: the toolbars under the
  stage were window-drag regions.
- On macOS in dark mode, the light theme showed a black sidebar: the native
  material now follows Napp's theme (`nativeTheme.themeSource`), and switching
  account loads the device's wallpaper whenever one is turned on.
- The phone's Usage page crashed: relative times no longer use
  `Intl.RelativeTimeFormat`.

## 0.9.61 – 2026-11-16

### Added

- A private Usage section in Settings, under What's New, visible only to the
  administrator account pinned on the server: one row per account, app
  installation and client, with device, system and last activity. Clients
  report activity on opening and interaction, at most once a minute. Migration
  `20261116010000`.

### Changed

- The privacy notice describes app and device activity records; its version
  is bumped, so it is shown once again.
- The workspace screen and the editor are split into focused modules, with
  browser coverage for drawing, suggestions and heading search. No change in
  behaviour.

## 0.9.60 – 2026-11-15

### Added

- Settings › Members lists the archive's members and waiting invitations,
  creates and withdraws invitations, and leaves the archive.
- Drawing opens pictures and boards on a full-screen canvas with a pen tray;
  a board can be handed to a phone signed into the same account over a
  private per-account Realtime channel.

### Changed

- Accepting an invitation opens the joined archive at once and removes an
  automatically created, empty default archive (no notes, folders, files or
  other members). Migration `20261115010000`.

### Fixed

- A write the collaboration server refused (a note locked by someone else, in
  the Trash, or no longer writable) is discarded on the device and the note
  reopened from the server, so a locked note always shows its real content.
- A metadata write refused by row level security now reverts instead of
  leaving the note in the Trash on one device only; trashing, pinning and
  filing save immediately rather than when the window hides.
- Notes locked by another member no longer offer Delete.

## 0.9.59 – 2026-11-15

### Changed

- Search lives in the Spotlight (⌘K / Ctrl+K): the note and book search
  buttons and the Find menu item are gone; a first-launch lesson asks for one
  ⌘K, and its seen flag syncs with the account preferences. ⌘F still finds and
  replaces in the open text.
- The find bar floats over the page with its arrows as separate drops; the
  Spotlight's group buttons bud off the field, which opens downward into the
  results.
- Menus and right-click menus open from the press point with a row of quick
  actions; their rows follow.
- The selection bubble has one colour button instead of six swatches.
- Books: the Board is a chapter list with the selected page beside it; the ⋯
  holds the page's actions and Trash is its own button; the archive switch is
  always shown and its Settings toggle is removed.
- Motion: the selection slides between notes and folders, folder notes and
  Settings rows enter in sequence, and all animations share `--motion-*` tempo
  tokens.

### Fixed

- Sliding the sidebar no longer shows the desktop through the page.

## 0.9.58 – 2026-11-15

### Changed

- Internal: the metadata save timing, the sequence for switching, leaving and
  deleting an archive, and merging a remote snapshot's notes moved out of the
  notes screen into tested modules. No change in behaviour.
- Development: local Supabase runs without Logflare, whose out-of-memory
  restarts stalled Auth during full-stack tests.

## 0.9.57 – 2026-11-15

### Fixed

- "Keep archived notes private" no longer turns itself off: profile saves
  write only the field that changed, and Settings reloads the profile when
  opened, so a window left open elsewhere can't overwrite it.

### Changed

- Internal: list filtering, shortcuts, pane layout, remarks, presence,
  invitations and the metadata save queue moved out of the notes screen into
  tested modules. No change in behaviour.

## 0.9.56 – 2026-11-14

### Security

- Desktop: privileged calls are accepted only from the app's own main frame;
  navigation, redirects, embedded webviews and device permissions are limited
  to the app; saved and opened file names and app:// asset paths are validated.
- Collaboration server: the authorisation cache is bounded, a fresh check
  drops the previous grant even when it fails, and a slow check can no longer
  overwrite a newer revocation.
- Account deletion reads its request in chunks and refuses bodies over 8 KiB.
- Electron 44.11.3, Vite 7.3.8 and patched transitive dependencies.

### Fixed

- Account deletion no longer fails on an old mention between blocked accounts
  (migration `20261114010000_erasure_safe_assignees`).
- Archives larger than the database's row limit load completely.

## 0.9.55 – 2026-11-14

### Changed

- ⌘B / Ctrl+B shows or hides the sidebar outside a note's text, where it stays
  Bold; ⌘\ still works.
- Delete account in Settings uses Settings' rows: a password row, a confirmation
  and Cancel / Delete Account. The public deletion page is unchanged.

### Fixed

- Escape closes Settings (after reverting an edited nickname, and not while a
  menu inside it is open).
- The face beside a note's title in the list is no longer clipped.

## 0.9.54 – 2026-11-13

### Fixed

- The archive switch's menu is no longer clipped by the sidebar column; it opens
  whole over the note list.

## 0.9.53 – 2026-11-13

### Changed

- The sidebar is a rail (people, Remarks, Archive, Recently Deleted, Settings and
  account) beside the folder column; a presence dot marks a member who is here now.
- Note list rows give the title two lines, with the preview and time under it; the
  list's title carries the count. Sidebar, list and note toolbar share one 40px band.
- In a framed Mac window the traffic lights sit centred in the top band and the
  sidebar no longer steps down, so the three columns stay level.
- Person, note, folder and archive sheets and a book's Trash use one flat layout:
  three number tiles and History grouped by day.
- Comments are a full-height column of the window with flat thread rows; the
  floating margin mode is removed.
- What's New is a page of Settings instead of a modal; after an update Settings
  opens on it.
- Palettes: Fjord, Rosewood, Night and Paper kept; Sage, Dune, Dusk, Mist, Blush and
  Linen added; Fjord is the default. Retired palettes keep drawing for whoever
  chose them; their background photographs are removed.
- Settings in flat rows; interface icons come from Tabler.

## 0.9.52 – 2026-11-13

### Fixed

- Titles wait for their collaborative Y.Text before accepting input, matching the
  note body. Typing during the first connection cannot enter the legacy REST save
  queue or produce a misleading Save failed after the live document arrives.

## 0.9.51 – 2026-11-13

### Fixed

- New notes join collaboration only after their database row is saved. Selecting
  the pending note still moves focus away from the previous note, without caching
  a permission refusal for a document that does not exist yet.
- Production deployment fails if the Render deploy hook is missing and always
  verifies the running backend revision before publishing the web client.

### Changed

- The collaboration server uses the always-on USD 7/month Render instance.
  Removed the obsolete scheduled keep-awake workflow.

## 0.9.50 – 2026-11-12

### Added

- Pictures open into one markup panel with a single row of tools (pen, highlighter,
  eraser, shapes, text, move, thickness, colour, fill, undo), Cancel and Done. Ink
  is written when Done is pressed.
- Pictures can be cropped and rotated without changing the original file.

### Changed

- The centre "Continue writing" home is gone; the app opens the most recent note.
- The note list uses plain date headers and flat rows. Sheet titles clamp to two
  lines, and a note's cover no longer draws over margin comments.
- With a side panel open in a narrow window, the sidebar and then the list step aside.
- Comments, History, Outline, the Book inspector and the footnote, page-setup and
  cover popovers animate out as well as in; docked panels arrive from their edge.
- Settings: explanatory sentences removed. The free Accent, Background and Foreground
  pickers are removed; previously saved custom colours are no longer applied.
  Translucency and Frosted glass are one Material control. Reset appearance no longer
  resets Style. Members and Leave archive live only in the archive sheet.
- Two icon styles (Clear and Tinted); the Book names its Write and Board views and
  is easier to read. Windows open and close in one way.

### Fixed

- Switching or leaving an archive waits for a save in flight instead of refusing.
- Network and rate-limit errors at sign-in are no longer reported as a wrong password.
- Adding an account no longer signs the saved one out.
- Auto-lock survives sleep and restart.
- Other tabs close when you sign out or lock.

### Security

- The collaboration server answers a malformed unauthenticated request with 400
  instead of crashing.
- A removed member's connection is closed when it stops answering token refresh.
- Note ids are case-checked; failed saves are retried.
- Limits on message size, token length, parallel image imports and readiness checks.
- Sign-up no longer reveals whether an address is registered.
- Desktop: only viewer-type attachments open directly, others are revealed in the
  folder; the window cannot navigate outside the app.
- A database hardening migration (`20261111010000_security_hardening.sql`) is
  included in the repository.

## 0.9.49 – 2026-11-02

### Changed

- Desktop: the interface zooms with the display the window is on — 1× on a
  laptop's built-in screen and on displays up to 2048 points wide, rising to
  1.25× at 2560, so a large monitor no longer shows small text.

## 0.9.48 – 2026-11-02

### Added

- Search highlights matches in note rows, shows the words around them, and opening a
  result (or pressing Return in the search field) opens the note at that passage.
- A Copy button on code blocks; the invitation link's copy button turns into a tick.
- Desktop: a web link's address at the window's foot while the pointer is on it.
- Without an open note, confirmations and errors replace the list's note count.

### Changed

- Settings, What's New and info sheets enter with a short rise and fade instead of
  growing from the pressed control; the light/dark switch crossfades.
- The You/Partner switch is a segmented capsule again; a note another member has open
  shows their picture instead of a pulsing dot.
- Motion and detail: drawn checklist ticks and dimmed finished items, a dropping pin,
  a sweeping loading placeholder, softer link underlines, table row hover, fading-in
  pictures, an accent drop cursor and a focus ring that settles onto its control.

### Fixed

- Failures other than a save (for example a refused clipboard) were reported as
  "Save failed" until the next save; they now show their own message briefly.
- The gap cursor beside tables and pictures was invisible on dark pages.

## 0.9.47 – 2026-11-01

### Changed

- Web and desktop take the phone's design: note list, sidebar, Settings, note/person/folder
  sheets and the note bar use soft cards and large titles; Archive and Recently Deleted
  use the phone's words.
- Home in the empty pane shows notes to continue, remarks to read and the other member's
  recent notes.
- Sign-in: the phone's title, sliding switch and a single soft card; no blue accent.

### Fixed

- Swiped rows settle on their buttons instead of overshooting.
- Opening a note no longer counts as an edit or changes its modification time.

## 0.9.46 – 2026-10-25

### Added

- Account deletion, policy acceptance and public policy/recovery pages; reporting,
  blocking and moderation controls backed by the existing deployed migrations.
- Browser smoke and full-stack tests for writing, persistence, invitations,
  unauthorized access, offline convergence, locks, history and account deletion.
- Explicit device-content removal with account-scoped Yjs cleanup, cross-tab
  coordination, blocked/aborted transaction handling and interrupted-removal recovery.
- Deployment revision, readiness and origin checks before Pages publication.
- A refreshed project overview and web/desktop branding.

### Fixed

- A concurrent edit during persistence could pair an older projection with a newer
  Yjs binary. Both are now captured together before asynchronous database work.
- Late cache writes and new document opens cannot recreate local copies during removal.
- Sign-in distinguishes service outages and request limits from refused credentials.
- Readiness tolerates slow backend responses without expensive exact counts.

### Distribution

- This release contains the web, desktop, shared core and collaboration server only.
  The separate mobile client and its commit history are excluded from main.

## 0.9.45 — 2026-10-20

### Fixed

- `keep-collab-awake.yml`: a scheduled firing delayed past midnight UTC read `today 23:00` as the coming evening and pinged until the ~5.7-hour ceiling (run 159, 00:11–05:52), outside the 06:00–22:59 window and against the 750 free instance-hours. The loop now exits at once before 06:00 UTC.

## 0.9.44 — 2026-10-19

### Fixed

- Comment anchors with no remark: a `CommentAnchor` whose thread has no row in `note_comments` (a comment started and abandoned by reload, closing the tab or switching note) stayed underlined for every member while the panel listed nothing. `RichTextEditor` takes `saidThreads` and decorates such anchors `comment-unsaid` (drawn like a resolved one, not clickable) — a decoration, never a write, because the mark may be the other member's still being typed. The set is this note's thread ids (`loadThreadIds`, once per open) plus the archive's live remarks from `Notes.tsx`, plus the local pending thread. Starting a second comment removes the first pending anchor.

## 0.9.43 — 2026-10-17

### Removed

- Mentioned in: the Link button beside each unlinked mention, with `linkPassage`, `PassagePlace.link` / `PlaceRequest.link` and the `.note-mention*` styles. It added a `noteLink` mark to the other note on arrival — a real edit, so a note opened from there was restamped "Edited". The name alone opens the note at the words.

## 0.9.42 — 2026-10-16

### Changed

- Fonts: `lib/localFonts.ts` lists installed families through `queryLocalFonts()` (asked on the opening click; Electron grants `local-fonts`), with a canvas-measured fallback list where the API is absent. `FontPicker` draws each family in itself with a search field; a chosen face is stored as one quoted family.
- Manuscript bar: the paragraph style `<select>` is a menu of styles drawn in their own look (headings, body, quote, bulleted and numbered lists) with Tiptap's shortcuts. Font and size stand in the bar from 980px of bar width (`.ribbon-group.is-type`), in Aa below it. Size is a free field with a list (1–400pt, half points).
- New attributes, null by default: `spaceBefore` / `spaceAfter` on paragraphs and headings (points), `textCase` (`upper` | `small`) on `textStyle`.
- Corkboard: parts are divider cards in the grid flow (`.board-part.is-divider`) instead of full-width headings; cards are 132px tall.
- Comment cards: one head row (avatar, name, time, tools), Resolve always visible, other tools on hover, reaction chips only when there are reactions, composer only on the active thread or with a draft, no reply rail, no "you" pill.
- Comment margin: placed at the column's edge (`MARGIN_ASIDE`); on the desk the sheet and margin are centred together. Cards are no longer positioned at their anchors: they stack under the header in passage order (CSS `order`), the panel is sticky inside the scroller, and the quote is shown again.

## 0.9.41 — 2026-10-16

### Fixed

- Margin comments: a card's `data-placed` (which turns its transform transition on) was set in a `requestAnimationFrame` that could be skipped, so cards jumped instead of gliding until a second placement. It is set synchronously after a forced style flush.

## 0.9.40 — 2026-10-16

### Changed

- Document archive (window): the structure column is removed. A title strip (`.manuscript-titlebar`) carries the archive, a chapter menu built from the structure rows and the notebook, the people shelf, `UpdateNotice` and one ⋯ menu (chapter actions, What's New, Settings, Trash). The phone keeps the structure drawer.
- The title strip's first button (and ⌘\\ in a document) toggles the corkboard in place of the sheet, with a view-transition crossfade (`toggleBoard`). Cards carry the structure's right-click menu (`structureMenus.tsx`, shared with `StructurePane`), the goal field and part renaming; notebook pages follow the chapters.
- The sheet is paper by default (`sheetTone: "paper"`); the desk is 14% darker than `--surface`. A status bar under the desk shows the estimated page, chapter words (selection words when there is a selection), chapter goal and book total/goal/today.
- A chapter opened from the one before or after it enters from below or above (`data-arrive`); otherwise it fades.
- Comments: when the editor body has room (`MARGIN_ROOM`, sheet width or a 520px note measure), `NoteComments` renders through a portal into a margin inside the page's scroller. Cards are positioned at their anchors with collision stacking, the active card keeps its exact place, and they glide on reflow. Otherwise the panel is unchanged.
- What's New items take an optional `image`, bundled from `assets/whats-new/` by `import.meta.glob`; a test checks every named file exists.

## 0.9.39 — 2026-10-15

### Changed

- Manuscript bar: the ribbon is cut to style, bold, italic, Aa and Insert (plus Review). Font, size, the other text effects, colour, highlight, alignment, spacing, indent and lists move into one Aa panel (`.format-panel`). Undo and redo leave the bar; ⌘Z and ⇧⌘Z remain. The container queries that hid controls one by one are gone.
- The bar's tools fade (`.is-quiet`) on a typed key in the desk and return after 8px of pointer travel, on focus inside the bar, or while one of its menus is open.
- Focus mode and typewriter scrolling get buttons in the bar end (`ManuscriptFrame.onToggleFocus` / `onToggleTypewriter`).
- Dark sheet: it takes the theme's page, ink, rule and accent through `--desk-*` tokens captured on `.manuscript-desk`, in place of fixed neutral greys.
- Structure rows with no title show the chapter's preview in italics.
- Botanical plates: the empty editor shows the whole plant centred above its line, instead of cropped off the corner. The tailpiece is 128px and centred, 2.75rem under the last line (it moved inside the text column, before "Mentioned in"). The draw order is the stem alone, then the sprigs from 560ms in 70ms steps.

## 0.9.38 — 2026-10-15

### Changed

- Flight to a sidebar place: the row's copy folds into a page-shaped sheet (`.note-flight-sheet`, non-uniform scale) and the vertical axis eases in and out, so it reaches the glyph before fading (it previously faded ~190px short).
- Directional note switches: the outgoing view-transition snapshot leaves in 110ms and the incoming page waits 90ms, so the two never overlap; travel 20px.
- `emerge` uses a cubic ease over 440ms from 0.5 scale so an overlay is seen travelling from its origin.
- `settleBack` keeps the chip opaque for 75% of a distance-scaled return; the drag chip shrinks toward the pointer while over a sidebar place.
- The editor header's resting "Edited …" readout is removed; the list row already carries the time. Transient states (saving, failure, waking, offline) remain.

### Fixed

- Smooth wheel scrolling: a frame timestamp earlier than the event made the first step negative; a scroll by anything else mid-glide now ends the glide instead of being overridden.

## 0.9.37 — 2026-10-15

### Added

- Desktop global shortcut `CommandOrControl+Alt+N` (and the Dock's New Note) brings the window forward and presses the New Note chord.
- Share capture via `#capture?title&text&url` (`lib/capture.ts`), lifted out of the address before routing and turned into a note once the archive is writable. Web manifest with a GET `share_target`; a one-purpose service worker redirects `share?…` to the fragment on-device so shared text is never sent to GitHub Pages. 192/512 icons for Android installability.
- Reading place per note (`lib/readingPlace.ts`): top block index and fraction, kept per device in localStorage (200 notes), restored once the document arrives unless something else scrolled first.
- Drag chip lifts on pick-up; a drop over nothing settles the chip back to its row (`settleBack`), a drop on a place keeps the thrown flight.

### Removed

- "Linked from" at the foot of a note (the note sheet keeps it) and its per-render backlink walk.
- Today's note and the daily-template helpers; templates stay.

## 0.9.36 — 2026-10-15

### Changed

- New `lib/motion.ts`: every movement has a source and a destination. Metadata changes that trash, archive, restore or refile a note throw a copy of its row (or of the drag chip) at the destination's sidebar glyph on an arc (separate X, Y and scale layers), and the glyph plays a landing (`glyph-take`). Deleting forever dissolves the copy in place. Sidebar rows carry `data-scope-row`.
- List FLIP: rows and day headings (`data-flip`) are measured before a metadata change and played back in `NoteList`'s layout effect, so neighbours close gaps and pinned notes rise into Pinned.
- Menus scale from their origin: `MenuSurface` points `transform-origin` at the last pointer-down, context menus at the clicked point; exits shrink back. Settings and What's New grow out of the pressed point (`emerge`), and the lightbox image zooms from its thumbnail.
- Sidebar hover wiggles removed. Drag-over opens the Trash, Archive and folder glyphs; the gear turns and the padlock shuts on press.
- Note switches carry direction (`data-note-direction`): the next note down rises, the previous falls, and the outgoing view-transition snapshot leaves the other way. Without a list origin the page only fades. The cover unrolls with a clip-path; Settings sections and What's New releases cross-fade without travel.
- Smooth mouse-wheel scrolling for notched wheels (trackpads and uncertain input stay native), eased toward an accumulating target per scroll box; snap containers and modified wheels are left alone.
- Scroll-edge masks on the sidebar, list, editor and Settings, present only while there is an edge to fade; off on Windows to keep ClearType.
- The note title appears in the editor strip once scrolled out of view (centred toolbar layout only).
- All movement is disabled under `prefers-reduced-motion`.

## 0.9.35 — 2026-10-13

### Changed

- Repository guide records that a new `null`-default attribute restamps old notes as edited, and where `storeDocument` guards against it. No behaviour change.

## 0.9.34 — 2026-10-13

### Fixed

- Opening a note that holds links to other notes no longer restamps it as edited. A Yjs projection spells `noteLink.blockId` as `null` where rows written earlier say nothing; `storeDocument` now hands the row back unchanged when the only difference is `null` attributes.

## 0.9.33 — 2026-10-13

### Changed

- Cap list cascades at 404ms and shorten person-scope transitions to 8px/200ms. Disable the list entrance while filtering.
- Drive row typing rings from the selected note's awareness; fade presence in/out over 120ms and keep idle presence static.
- Shared menu surfaces retain inert, accessibility-hidden content for an 80ms exit, cancel exits on reopening, enter over 140ms/2px, and fade submenu changes without animating dimensions. Preserve native system menus and run chosen actions immediately.
- Shorten sheet frame/avatar entrances to 220/320ms and reduce sidebar hover excursions. Preserve direct swipe tracking and explicit action buttons. Respect reduced motion throughout.

## 0.9.32 — 2026-10-13

### Added

- Explicit paragraph/heading `blockId` attributes, null by default and assigned only by Copy link to paragraph. `noteLink.blockId` routes through `openPlace` and the existing passage decoration. Typed and pasted `[[Title#^id]]` links resolve against the open archive.
- Structural-edit anchor deduplication retains the original when a linked paragraph is pasted before it. Markdown exports/imports keep the paragraph marker; EPUB keeps links between exported chapters.
- The collaboration image includes shared pure helpers under core/src/lib. Preview Yjs projections and server schema verification cover the new attributes.

## 0.9.31 — 2026-10-13

### Added

- Lazy local Italian/English OCR using Tesseract.js, with worker, CPU-specific WebAssembly and language data bundled in both shells. PDF extraction falls back to rasterization and OCR for pages without selectable text.
- `media_text` with archive RLS and Realtime; explicit indexing from the collection menu, Chapter actions and command palette. List search and palette search join the stored recognized text to media references in each note.

## 0.9.30 — 2026-10-13

### Added

- Whole-manuscript EPUB 3 export from Chapter actions, using live editor JSON for the open chapter, XHTML chapter files, navigation, citations, footnotes, embedded pictures and drawings. Stored ZIP writer preserves the first uncompressed mimetype entry.

### Fixed

- Prevent writing-bar groups from overlapping the right-hand controls. Add a persistent page navigator with page selection and render only the active page or spread. Keep preview snapshots scoped to their chapter; show a reading bar while Pages is open.

## 0.9.29 — 2026-10-13

Pages, heads and spreads.

### Added

- `settings.page.headers` and `settings.page.facing`. `printPageCss()` in
  `spaceShape.ts` writes `@page` rules — paper, margins, and the running heads
  and numbers in CSS margin boxes, `:left`/`:right` for spreads, nothing on
  `:first` — into a stylesheet that exists only while a chapter is on the
  desk. Chromium (and Electron's `printToPDF`) paginates and numbers it.
- The Pages view (`PageSpread`): the chapter copied out of the sheet into CSS
  columns one page high, each page a window onto its column. Read-only; the
  editor underneath is never paginated or rebuilt.

### Changed

- A printed chapter follows the page setup's paper and margins instead of the
  fixed 16 mm every print had.

## 0.9.28 — 2026-10-13

The book as cards.

### Added

- `ChapterBoard`: the structure's rows laid out as cards in place of the
  sheet, toggled from the Chapters heading. Same `onMove`, same `chapter`
  info, so nothing new is stored. `dropTarget()` moved into `manuscript.ts`,
  shared by the structure and the board, with a test.

## 0.9.27 — 2026-10-13

A book that cites its sources.

### Added

- `archive_sources` (migration `20261013030000`): one CSL-JSON row per
  citation key, member-read, writer-written. An import is an upsert.
- `lib/citations.ts`: BibTeX and CSL-JSON readers, and two hand-written
  styles — author-date and numeric — chosen by `settings.page.citationStyle`.
  No citeproc.
- `citation` (inline: `key`, `locator`, `label`) and `bibliography` (block)
  in `BASE_EXTENSIONS`, every attribute null by default. Nothing numbered is
  stored: citation keys ride in `targetsOf()` beside the cross-references and
  are counted at read time.
- Markdown: pandoc's `[@key, locator]` and the `::: {#refs}` div, both read
  back. DOCX prints citations and the bibliography from the live library.

## 0.9.26 — 2026-10-13

Updates taken out.

### Removed

- 0.9.20's Updates scope, `lib/updates.ts` and `loadRecentVersions()`,
  reverted whole: the note sheet's versions and the person sheet already say
  who changed what, so it was a second answer to the same question. Do not
  re-propose it.

## 0.9.25 — 2026-10-13

Tasks taken out again.

### Removed

- 0.9.24's tasks: `lib/tasks.ts`, the sidebar's Tasks row and the tasks in
  ⌘K, reverted whole. Jacopo did not want the feature; do not re-propose it.

## 0.9.24 — 2026-10-13

Tasks with a name and a date.

### Added

- `lib/tasks.ts`: a task's person and date are read from its own words — an
  @member (`mentionedIn`, as comments read them) and the first date written
  2026-10-20, 20/10 or 20/10/2026. No schema; the words export as they are
  and the ISO form is what Obsidian's Tasks plugin reads. `yourTasks()` is
  the open tasks handed to you anywhere, or dated and unnamed in your own
  notes, soonest first. The sidebar's Tasks opens ⌘K standing in them; a task
  goes to its line through `openPlace({ passage })`.

## 0.9.23 — 2026-10-13

Follow somebody through a note.

### Added

- Follow, from a collaborator's presence card. The caret renderer carries
  `data-caret-user`; while following, every awareness change scrolls that
  caret into view if it has left it. Ends on wheel, touch or an unmodified
  key, when the person leaves, or when the note changes.

## 0.9.22 — 2026-10-13

A note for today, and notes to start from.

### Added

- `lib/templates.ts`: a template is any note in a folder named Templates or
  Modelli; `dailyTitle()` writes the date the reader's language writes it.
  ⌘K offers Today's note (opened if it exists, else made, from a Daily /
  Giornaliera template if there is one) and New from template.
  `handleNewFrom(seed)` makes a note with a title and content;
  `handleNew` stays argument-free, because it is bound straight to buttons.

### Fixed

- A note made while Remarks (or Updates) was open was filed under the scope's
  id as if it were a folder, and the insert failed on the folder foreign key.
- A fuzzy ⌘K match ranks above keywords only in two runs that each start a
  word; anything looser goes under the command's keywords and second line.

## 0.9.21 — 2026-10-13

Suggest changes instead of making them.

### Added

- `suggestedInsert` and `suggestedDelete` marks in `BASE_EXTENSIONS`, and
  `features/editor/lib/suggestions.ts`: an `appendTransaction` that, while
  Suggesting is on, puts deleted words back marked and marks typed ones
  (one replace step inside one text block), `suggestionsIn`, `suggestionAt`
  and `settle` for accepting and rejecting. The manuscript bar offers it when
  the document's `review` feature is on. Markdown and DOCX leave pending
  insertions out and keep pending deletions; print and the rasterised PDF do
  the same.

## 0.9.20 — 2026-10-13

See what changed while you were away.

### Added

- The `UPDATES` scope: notes another member wrote in after this account last
  opened them. `changedSince()` in `lib/updates.ts` reads
  `loadRecentVersions()` (the last seven days of `note_versions`, light)
  against `remarksSeen`, which already holds when each note was last opened
  and travels with the account; a note never opened is measured from the
  seven-day floor. Read on arrival and on every wake. The sidebar row shows
  only while something is waiting.

## 0.9.19 — 2026-10-13

Chapters that say how far along they are.

### Added

- `notes.chapter jsonb` — `{ status: draft|revised|final, synopsis, goal }`,
  checked in Postgres and read by `chapterFromStorage()` in `manuscript.ts`.
  It is `NoteMeta.chapter`, written by `persistMetaDiff` like `position`, so
  it moves no version and is not an edit. The structure pane draws the status
  as a dot, the synopsis as two lines under the name and the goal beside the
  count; the chapter's right-click sets all three, the last two in place.

## 0.9.18 — 2026-10-13

Comments that know who they are for.

### Added

- `note_comments.mentions uuid[]` (frozen with the body: only the author may
  change it) and `note_comments.assignee_id` (any editor, every row of the
  thread). `private.check_comment_people()` refuses a mention or an assignee
  who is not a member of the archive.
- `note_comment_reactions (comment_id, user_id, emoji)`: members read, a
  member inserts and deletes only their own, and only on a remark in the same
  archive and note.
- `mentionedIn()` (longest name first, whole names), `mentionQuery()`,
  `isForYou()` and `tally()` in `commentThreads.ts`. The panel suggests
  members after @, draws the names, filters For you, assigns, and reacts with
  six fixed emoji, optimistically.

### Fixed

- `note_comments` was never in the `supabase_realtime` publication, so
  `subscribeToComments` heard nothing and a remark reached the other member
  only when the archive was read again for another reason. It and the
  reactions table are published now.

## 0.9.17 — 2026-10-13

Notes that name each other, and a search that forgives.

### Added

- Unlinked mentions. `mentionOf()` in `lib/derived.ts` finds a note's title as
  plain words in another document, a text block at a time and folded both
  sides; a whole word only at an end that is a letter or digit, never inside a
  `noteLink`, and not for titles under three characters. `Notes.tsx` memoises
  the list beside the backlinks; a note that already links is a backlink, not
  a mention. NoteEditor shows "Mentioned in" with Link, which sends
  `openPlace({ passage, link })`; the editor's `linkPassage()` adds the
  `noteLink` mark to the first unlinked occurrence through its own binding.
  `findPassage()` takes a `skip` predicate. Rules read out of Obsidian 1.14.4.
- Fuzzy ⌘K. `fuzzyMatch()` in `lib/spotlight.ts`: the query's words in order,
  else its letters; scored by runs, runs starting mid-word, spread, start and
  name length. Two or three runs rank between a whole match and a heading,
  more go under a command's second line.

## 0.9.16 — 2026-10-10

Frosted glass is yours to turn on.

### Changed

- `Appearance.frosted`, default `false`, switched in Settings → Style →
  Material. It sets `has-frosted-glass` on the root, which now scopes 0.9.15's
  wallpaper glass (`--glass-tint`, `blur(48px) saturate(1.5)`, transparent
  `.sidebar-footer`); without it the columns are 0.9.14's again (88%,
  `blur(18px) saturate(1.06)`). The picture palettes bring their picture only
  while it is on, and otherwise apply their three colours alone. Travels in
  `profile_preferences` with the rest of the appearance.

## 0.9.15 — 2026-10-10

Eight palettes made of glass and light.

### Added

- Presets Cosmic, Violet, Lavender, Vanilla, Abyss, Ember, Pine and Aurora
  (`APPEARANCE_PRESETS`). Each has a picture in
  `packages/core/src/assets/palettes/<id>.jpg`, picked up by
  `import.meta.glob` in `SettingsPanel`; choosing the preset sets it as the
  wallpaper with `glass: 30`, `wallpaperDim: 12`, `wallpaperBlur: 0`. The
  pictures are original, generated for this, 200×112 — only ever seen through
  a 48px backdrop blur.

### Changed

- Sidebar and list glass over a wallpaper: `--glass-tint` (the Liquid Glass
  slider) instead of a fixed 88%, `blur(48px) saturate(1.5)` instead of
  `blur(18px) saturate(1.06)`. `.sidebar-footer` is transparent over a
  wallpaper, like the toolbars. The note page stays opaque.

## 0.9.14 — 2026-10-09

Pasting from Pages, Word and TextEdit keeps its look.

### Fixed

- `inlinePastedStyles` (`transformPastedHTML`): RTF on the macOS clipboard
  reaches Chromium as Cocoa HTML with every style in a `<style>` block keyed by
  class, which ProseMirror never reads. Class rules are written onto the
  elements they match, and a `font` shorthand's italic or bold becomes
  `<em>`/`<strong>`, so centring and emphasis survive.
- `reflowPasted` collapses runs of empty spacer paragraphs, drops trailing
  ones, closes the slice start when the first paragraph is aligned (so it is
  not poured into the caret's paragraph), and no longer leaves an empty
  `textStyle` mark behind in a manuscript.

### Known

- Preview copies a PDF's text through PDFKit, which reports every font as
  Helvetica: no italics, alignment or indent reach the clipboard at all.

## 0.9.13 — 2026-10-09

Text pasted from a PDF keeps its paragraphs.

### Fixed

- `reflow.ts` (`transformPasted`) rejoins a paste that arrives one paragraph
  per printed line: lines of a uniform measure are merged unless short and
  sentence-ending (paragraph end) or short without a sentence (heading); a
  style change with no space at the seam (a page turn) splits the paragraph.
  In a manuscript, pasted font family, size and line height are dropped.

## 0.9.12 — 2026-10-08

Switch between accounts without signing in again.

### Added

- `session.ts` keeps each account's tokens under `napp:accounts` when it is
  left (`switchAccount`, `addAccount`, `otherAccounts`); `clearSession` forgets
  only the account signing out. The sidebar's footer button is Switch account,
  a menu with the saved accounts, Add account and Lock & sign out. A rejected
  token drops the account from the list.

## 0.9.11 — 2026-10-07

Notes open faster in the browser.

### Changed

- `collab.ts` keeps the last eight notes' `Y.Doc`, IndexedDB store and
  provider open on the shared socket instead of destroying them on every
  switch; a parked note clears its awareness. Measured in WebKit against the
  live server: a revisit went from 490–710 ms to 200–235 ms before words.
- `prefetchNote` opens and parks a note on mouse hover over its row; a first
  open with a 400 ms hover went from 450–670 ms to 180–230 ms.

## 0.9.10 — 2026-10-07

The window's shape, back as it was.

### Reverted

- The 0.9.9 shape: floating sidebar and list panels, the band without its
  hairline and the capsule material. `styles.css` is back to 0.9.8. The
  writing group's centring on the scroll box and the chunk-reload fix stay.

## 0.9.9 — 2026-10-07

Panels with a shape, and Settings that always opens.

### Changed

- Sidebar and note list are floating panels (8px inset, 14px radius) on the
  page's ground: the sidebar as a `::before` layer, the list as an inset box.
  The note keeps its band and hairline; list header 44px and note band 60px so
  every capsule's centre is at 30px.
- Toolbar capsules have a top light edge and a contact shadow
  (`--capsule-*`).
- The note's writing group is centred on the scroll box's content area
  (where the words are centred), not on the strip, so a classic scrollbar no
  longer leaves it to the right of the text; clamped 16px clear of its
  neighbours (`NoteEditor.tsx`).

### Fixed

- A tab left open across a deploy requested a chunk Pages no longer serves
  ("Failed to fetch dynamically imported module"). `vite:preloadError` now
  reloads once (guarded by a 10 s stamp), and the error screen's Try again
  reloads instead of re-rendering.

## 0.9.8 — 2026-10-07

Pictures you can edit, and folders in your order.

### Added

- `SheetPortrait` press opens View / Edit / Change / Remove (page-only menu,
  never `popUpMenu`: Change opens a file dialog); Edit re-crops the stored
  picture. Used by the page's note photo and the note sheet; "Edit photo" in
  the row menu.
- Cover: explicit Edit mode (drag, Done/Cancel) instead of dragging on any
  press; holding a picture cover opens it full screen (`ImageZoom`).
- Folders are draggable (`folder:<id>` drag ids, `lib/folderOrder.ts`); the
  array order is the persisted `position`.

### Changed

- ⌘\ and the sidebar toggle hide only the folders: `pane-slide.is-sidebar`
  and `pane-slide.is-list` are separate slides, the list hides only in focus
  mode.

### Removed

- The alt caption under pasted images and videos, and in the lightbox.

## 0.9.7 — 2026-10-06

Delete what you made, and clear Notes in one go.

### Changed

- `archives.created_by` (backfilled with each archive's first member, set by
  a trigger on insert and frozen on update). `archive_deletion_refusal` lets
  the maker delete an archive others are still in; the archive sheet offers
  the maker "Delete for everyone" and no Leave.

### Added

- Right-click on Notes in a book's structure: move every page under it to
  the Trash, confirmed in a submenu.

## 0.9.6 — 2026-10-06

Continue as note, and a book each.

### Added

- Continue as note: on chosen words in a chapter (bubble and right-click
  menu), a notebook note opens with the words as a blockquote linked to the
  chapter. Clicking the quotation opens the chapter and lights the passage
  through a ProseMirror decoration (`flashPassage`, replacing `flashComment`).

### Changed

- 0.9.5's renaming of comments to "notes" in a book is undone, and open
  comment threads are no longer listed in the structure; "Notes" is again the
  book's non-chapter pages.
- The Book preset makes `manuscript: "own"`: one manuscript per member.
  Existing books keep what they stored.
- The book inspector keeps its three panels mounted, so switching tab no
  longer reloads them.

## 0.9.5 — 2026-10-06

The writing bar works again, and notes you can find.

### Fixed

- 0.9.3 put `overflow: hidden` on the ribbon to keep it on one row, which
  clipped every menu that opens inside it (colour, highlight, alignment, more
  effects, Insert): the bar read as dead. The container queries alone keep it
  on one row.
- Switching the inspector to Headings or Versions cancelled a note not yet
  written; only closing the inspector does now.
- A note added, resolved or deleted refreshes the book's Notes list at once
  instead of waiting for Realtime.

### Changed

- In a book, comments are named notes throughout, and the Notes section of
  the structure is always shown ("None yet" when empty).

## 0.9.4 — 2026-10-06

Documentation brought up to the 0.9 releases.

### Changed

- README, DESKTOP, PRODUCT and SECURITY describe book archives, eight seats,
  new archives seated with existing co-members, the version-free installer
  names and their direct download links, and a release on every push to
  `main`. This changelog gains 0.9.0–0.9.3.

## 0.9.3 — 2026-10-06

A chapter bar on one line.

### Changed

- The chapter bar never wraps onto a second row. In a narrow window the least
  used tools step aside first — the text's own font, indents, undo and redo,
  then spacing and size, then alignment — and Insert always stays.
- The "Edited" time and the inspector button are gone from the bar (the
  inspector is still ⌥⌘I). New chapter is the + beside Chapters.

## 0.9.2 — 2026-10-06

Notes on the words, a quieter book, and eight seats.

### Added

- **A note on a passage.** Select words, right-click, Add note. Open notes are
  listed under Notes in a book's sidebar; pressing one opens the chapter and
  lights the passage for a moment.
- Find, Comments and Versions have their own buttons in the chapter bar.
- What's New links the Mac and Windows installers, and a book's sidebar says
  when a newer desktop version is out.

### Changed

- A book no longer makes research pages. Pages made before stay under Pages
  and open as plain notes, never on the sheet.
- The word count sits at the foot of the structure; You / Partner is shown only
  when somebody else is in the archive.
- ⌘K / Ctrl+K opens search from inside the text; with words selected it still
  makes a link.
- Installers have version-free names (`Napp-mac-arm64.dmg`,
  `Napp-mac-x64.dmg`, `Napp-windows-setup.exe`), so
  `/releases/latest/download/<name>` is always the newest.

### Fixed

- Turning on the archive switch and changing archive no longer turns it off.

### Security

- `archives.seat_limit` defaults to 8 (was 2), and every archive on the old
  default was raised. `create_archive` seats everyone the maker already shares
  an archive with, up to the limit — still through the seat trigger.

## 0.9.1 — 2026-10-06

Notes or Book, archives you can delete, and a clearer book.

### Added

- New archive asks for a name and whether it is notes or a book; Archive info →
  Type changes it either way without losing anything.
- Any archive but an account's first can be deleted, by its last member.
- A book opens on the chapter last written in, and has its own Trash with Put
  back and Delete forever.

### Fixed

- What's New stays read; avatars fill their circle.

## 0.9.0 — 2026-10-06

Write a book, with footnotes, captions and cross-references.

### Added

- **Document archives.** `archives.kind` is `notes` or `document`. A book is
  chapters in one order, grouped into parts, written on a sheet with the
  document's page set-up and a Word-like writing bar.
- Footnotes, numbered figure and table captions, and cross-references across
  chapters; no number is stored, every one is counted.
- Numbered headings, a contents block, ⌘K spotlight over headings, lines,
  footnotes, people, versions and settings, an inspector (⌥⌘I), focus and
  typewriter modes, a word goal.
- Print and Save as PDF as two items; What's New.

## 0.8.0 — 2026-10-05

A note's history, sheets for a note, a person and a folder, and more than one
archive per account.

### Added

- **What a note used to say.** The collaboration server keeps versions of each
  note, with who wrote them and how many words came and went. A version can be
  named, compared with the present and restored — restoring keeps the present
  as a named version first.
- **Sheets.** Hold a note's row still for its sheet: owner, folder, words,
  versions, remarks, links and dates. A face opens a person's sheet, a folder's
  row its own. A name inside a sheet opens the next one, and Back returns.
- **Spaces.** An account can belong to several archives and switch between them
  without signing out. Settings → Archives lists them, makes new ones and turns
  on the switch at the top of the sidebar, which is off by default. Each archive
  keeps its own sort, recents and folded groups.
- HEIC photos can be added to a note.

### Changed

- The desktop app uses the system's own menu for cutting, copying and pasting
  text.
- The sidebar toggle sits on the left of the note list.

### Security

- No member can delete a whole archive any more, and an archive's seats can no
  longer be set below the members already in it.
- An invitation is claimed while the account is being registered.

## 0.7.0 — 2026-10-04

A new sign-in page, quieter toolbars, larger icons, and a sign of where the
other member is.

### Added

- **You can see which note the other member has open.** Its row in the list
  carries a dot in their colour, with a wave leaving it. It needs presence on
  for both of you, and follows "Collaborators in notes".

### Changed

- **A new sign-in page.** The pitch on the left, on a colour that follows the
  word turning in its pill — notes, drawings, remarks, pictures, checklists,
  tables — and the form on the right in boxed fields.
- **Toolbar icons are grey at rest** and take their tool's colour only under
  the pointer or while open. The colours are the palette's own, matched to the
  page, and the toolbar groups lose their frame.
- **Whose notes you are reading is a compact switch** at the top of the
  sidebar — a small face and a name — instead of two large portraits.
- **Larger icons** in the toolbars and the sidebar.
- **A lower cover and a smaller note title**, so the text starts sooner.
- Over a wallpaper or translucency, the day headings in the list are plain
  text rather than solid bands.
- The sidebar handle leans the way the columns are about to go, and the
  new-folder plus turns under the pointer.

## 0.6.0 — 2026-10-03

Smoother motion, a Style section in Settings, and note rows shaped like Notes.

### Added

- **Settings → Style**, under Appearance. Icon style — Default, Dark, Clear or
  Tinted, with a tint colour of your choosing — applies to the sidebar, the
  toolbars, the note list and the menus. Folder colour and text highlight
  colour take Automatic or one of the system's hues. Translucency moved here,
  with a Liquid Glass slider from clear to tinted.

### Changed

- **The sidebar slides without stutter.** Showing and hiding the columns no
  longer lays the note out again on every frame of the slide.
- **Opening a note fades the previous one out** instead of cutting to the new
  one, and a note's text that arrives after the loading bars fades in.
- **Note rows look like Notes.** No document icon on every row: the title, then
  the date and the first words, then the folder wherever the list spans
  several. A note's photo or drawing is a thumbnail at the right, and an unread
  remark is a dot in the margin.
- Hovering the list no longer flickers: the wash arrives at once and fades out,
  and the dividers fade with it. Sidebar icons answer a click.
- Sidebar icons start further left; a folder's disclosure arrow is at the end
  of its row.

### Fixed

- Menus over the note list blur what is behind them again. With translucency
  on, the list showed through a menu sharp, and nearly unreadable on a clear
  setting.

## 0.5.0 — 2026-10-03

A redesign toward a Mac application rather than a web page in a window.

### Changed

- **New icons.** Every glyph is now Phosphor, drawn as filled outlines that sit
  on whole pixels. The old set had its stroke forced to one pixel, which is
  what made every icon look thin.
- **The people the archive is shared between are faces at the top of the
  sidebar.** Large, with names, the way iMessage shows pinned conversations:
  the chosen one lifts and takes a ring in that person's colour, a green dot
  says who is here, and a typing bubble says who is writing in the open note.
  The row scrolls sideways, collapses as the folders scroll under it, and
  changing person slides the list in from that side. A member without a
  picture is a grey monogram, as Contacts draws one.
- **Settings looks like System Settings.** Coloured tiles name the sections,
  rows carry no icons, the pane is titled with its section, and Profile opens
  on your face, name and address. It closes with an animation instead of
  vanishing.
- **New palettes.** Graphite (a Mac window's grey and the system blue) is the
  default for new accounts. Night, Plum, Espresso and Moss are new; Midnight
  and Paper are revised; Ink, Indigo, Aubergine, Amber and Sage are gone.
  Fjord and Rosewood are unchanged, and the colours you already chose stay
  yours.
- **One shape for a note row.** Hover is a faint wash instead of a black row,
  the selection is a rounded grey shape with the icon in the accent, and a
  swipe uncovers the system red or purple behind the row.
- **Calmer chrome.** Counts and dates are in the system font instead of
  monospace, section labels are no longer in capitals, the search field is a
  32px recess, toolbar buttons are grouped in capsules, and nothing moves or
  grows when the pointer merely passes over it.
- **Motion where the hand acts.** A note's cover, title and words arrive in
  reading order; opening a folder or a person deals the notes in.
- **The sidebar is one column from top to bottom.** New folder is on the
  Folders heading, and the button that hides the columns is beside the list's
  ⋯. With the columns hidden, the note's strip offers show, new note and
  search. The note's header stays one row down to much narrower panes.

### Desktop

- Buttons and rows take the arrow cursor rather than the web's hand, and the
  sidebar, list and menus no longer take a text selection.
- The Dock menu offers New Note.

## 0.4.4 — 2026-10-01

### Changed

- **Notes are set in a reading face.** Title, headings and body use Literata,
  a serif drawn for reading on screens and shipped with the app, so the note
  looks the same on a Mac and on Windows and the Weight slider finally does
  something on Windows. The interface stays in the system font. Settings →
  Reading → Face puts the note back in the system font.

### Fixed

- **"Something broke — removeChild" for anybody whose browser translates the
  page.** Chrome and Edge offer to translate the interface into the reader's
  language, and the translator replaces React's text nodes with its own; the
  next render then removes a node that is no longer there and the whole app
  falls to the error page (which the translator had rendered "Se tromper").
  Both shells now declare the page untranslatable. A reader whose browser is in
  another language sees the English interface rather than a crash.
- **The editor header is one row again at ordinary widths.** It needed 810px of
  pane to stay one row, so a 1280px window with both columns open got two and
  a 1000px window got three. The tools now share the first row whenever they
  fit beside the note's state and actions, and never take more than one extra
  row; the save state shortens rather than moving to a line of its own.
- **Text is sharp on Windows.** A finished entrance animation that still filled
  forwards, and an invisible wallpaper layer fixed over the document, each kept
  the whole interface in a transparent compositing layer — where Chromium draws
  no ClearType. Neither is composited any more, and the note page is opaque in
  front of a wallpaper.
- **The desktop window's compact layout respects its own buttons.** Below 768px
  wide the app switched to its phone layout and forgot the traffic lights on
  macOS and the caption strip on Windows, which then sat on top of the back
  button and the ⋯ menu — and the window had nothing to drag it by.

## 0.4.3 — 2026-09-27

### Fixed

- **The editor header stays readable in narrow windows.** Formatting controls
  move to their own row before they can cover the last-edited time or note
  actions. In very narrow panes, the time gets a separate line too.
- **The UI preview opens again.** Its in-memory collaboration stand-in now
  supports the reconnect action used by the app.

### Changed

- **Render readiness failures identify the unavailable dependency.** The
  collaboration server logs whether Supabase or Redis failed the readiness
  check and logs when the service recovers.

## 0.4.2 — 2026-09-18

### Fixed

- **A note that never opens, under "Waking the server" that never stops.** The
  server was awake and answering the whole time; what had stopped was the one
  socket the window holds for the session. A connection attempt has no timeout,
  so a half-open socket left behind by a slept laptop or a changed network never
  opened, never failed and never closed — and nothing retried, because the parts
  that reconnect watch for a socket that is either connected or disconnected, and
  this one said it was still connecting. Quitting the app was the only way out.
  The window now takes the socket back up when it notices it has come back, and
  after two minutes of a note not opening — well past the minute the server's own
  waking takes, so a real wait is never cut short.
- **A note you are not allowed to open says so**, instead of reading as a wait
  that will not end.

## 0.4.1 — 2026-09-16

### Fixed

- **Typing a question mark in the desktop app no longer opens the shortcuts
  sheet.** The sheet was on a bare `?`, and macOS matches a menu's keys before
  the keystroke reaches the page — so the app's own rule, that a bare letter
  belongs to the field it was typed in, never got a say. It was the app only;
  the browser was always fine. The sheet is **⌘/** now, on every platform and
  in every place the shortcut is named.

## 0.4.0 — 2026-09-16

### Added

- **Shapes in a drawing, drawn on purpose.** A straight line, an arrow, a
  rectangle and an ellipse are tools of their own now, beside the pen: press
  one, drag between two points, and the mark is the shape. Pressing the shape
  you are holding puts it down again. Holding a stroke still at the end still
  snaps it, as before.
- **A fill for a rectangle or an ellipse.** It is the chosen ink at the
  highlighter's own translucency, so a filled shape over the words leaves the
  words readable.
- **Captions on a drawing.** Words placed on a board, on the page layer or on a
  picture: choose Caption, press where they should start, type, press Return.
  The nib chooses the size. They travel with the note, appear in the row's
  thumbnail, and leave in an exported Markdown file, a DOCX and a PDF.
- **Marks can be picked up and moved.** Choose Move a mark and drag any stroke,
  shape or caption to somewhere else on the same surface.

### Fixed

- **A file attached from the Attachments menu lands where you are looking.**
  Opening a note leaves the caret unset, and a chosen PDF, video or photograph
  was being inserted above the first line of the note — out of sight in a note
  of any length, while the status line said the file had been attached. With no
  caret it now goes at the end, a caret you have placed still wins, and the note
  scrolls to what arrived.
- **The catalogue heading is one line with the rest of the window's chrome.**
  The scope's name and its tally sat stacked, so neither shared a line with the
  sidebar or the note beside them; they are side by side now, and New note is
  as quiet as the controls around it.
- Interface motion is back inside the durations the app declares, with a
  duplicate description of the small round buttons removed.

## 0.3.8 — 2026-09-08

### Fixed

- **The formatting toolbar stays with the page controls in narrow note panes.**
  It remains centred in the editor header alongside navigation, comments,
  search and note actions instead of creating a second toolbar row.
- **Live presence starts the editor header.** Collaborator avatars sit at the
  left edge, leaving the formatting toolbar centred.
- **Settings stays responsive under fast input.** Rapid section changes no
  longer replay a page entrance or repeatedly re-measure the navigation, and
  rapid appearance changes are coalesced before the next paint.

## 0.3.7 — 2026-09-08

### Fixed

- Kept compact editor controls in one toolbar row.

## 0.3.6 — 2026-09-08

### Fixed

- Improved narrow-editor toolbar and Settings responsiveness.

## 0.3.5 — 2026-09-05

### Changed

- Migrated the native clipboard bridge to Electron 44's asynchronous
  `clipboard.read()` API after the old helpers were removed.

### Known issues

- Pasting images, including text selections that contain images, remains
  unresolved in the desktop app. Version 0.3.5 must not be considered a fix
  for the original image-paste problem.

## 0.3.4 — 2026-09-05

### Fixed

- **Restored the intentional note-row swipe.** The gesture remains available
  on touch and trackpad with its existing explicit action buttons; it was
  removed by mistake in 0.3.3.
- **CI is deterministic again.** The backend job pins the verified Supabase
  CLI rather than asking GitHub for `latest`, which was rate-limited before it
  could install; cleanup now also tolerates a setup failure.

## 0.3.3 — 2026-09-05

### Fixed

- **CI is deterministic again.** The backend job pins the verified Supabase
  CLI rather than asking GitHub for `latest`, which was rate-limited before it
  could install; cleanup now also tolerates a setup failure.

### Changed

- This release mistakenly removed the intentional note-row swipe. It was
  restored immediately in 0.3.4.

## 0.3.2 — 2026-09-05

### Fixed

- **Larger videos and reliable desktop image paste.** Private attachments now
  accept files up to 100 MB. In Electron, a rich-text paste now reads the
  native image bytes even when the copied text includes HTML, so copied images
  are stored with the text as they already are in the web app.

## 0.4.4 — 2026-10-01

### Changed

- **Repository renamed to Napp.** `Jacopo792/note-sharing-app` → `Jacopo792/napp`. The web app now runs at `https://jacopo792.github.io/napp/` with base path `/napp/` (`supabase/config.toml`, GitHub Pages, `VITE_WEB_ORIGIN`/`VITE_BASE_PATH`, Electron update and menu links). The GitHub description is now _A private notes app for two, with rich-text editing, real-time collaboration, offline support, and native desktop and web clients._ The old repository name redirects.

## 0.3.1 — 2026-09-05

### Fixed

- **Pasted images now load in the desktop app.** Copying text with images from a web page and pasting it into a note now works in the Electron window the same way it already did in the browser: the paste keeps the surrounding HTML and images in place, and a multi-image copy that exposes its files alongside its `<img>` tags uploads the files directly instead of refetching their `src` through the collaboration server. `blob:` URLs from another renderer, relative `src` values and `data:` images are handled without a round-trip that could never succeed, the import endpoint now accepts `image/svg+xml` and `image/avif` (with `image/jpg`/`pjpeg` normalised to `image/jpeg`), and the desktop content-security policy allows the resulting `blob:` video and image URLs.
- **Videos (MP4/WebM/MOV) now upload and play everywhere.** The attachment allowlist was widened to `video/mov`, `video/x-quicktime` and `video/m4v` (`20260905020000_video_mime_variants.sql` — already applied to the linked project), MOV files that a browser reports as `video/mov` are normalised to the bucket's `video/quicktime` on upload, and the note view shows a proper loading state and a `This video could not be played` error instead of a blank frame when the codec is unsupported.

## 0.3.0 — 2026-09-05

### Added

- **Attach a video.** MP4, WebM and MOV join PDF as note attachments, in the
  same private bucket and the same Attachments menu.
- **Export a note as DOCX or PDF**, from the Attachments menu — a full
  rendering of the note's own formatting, images and drawings, independent of
  the browser's print-to-PDF.
- **Pasting a picture keeps its formatting and its place.** Copying from a web
  page now carries the surrounding HTML and inserts the image where it was
  pasted, instead of dropping to plain text. An image from another site is
  fetched through the collaboration server rather than the browser, so it
  works regardless of that site's CORS policy. A screenshot copied on the
  desktop app pastes as an image too.
- The general drawing brush now marks up a picture or a video's own thumbnail
  when a stroke crosses it, the same way it already could a `drawing` node.
- A single stroke can be selected and deleted on its own, without erasing
  around it or clearing the whole layer.

### Fixed

- A drawing's in-progress line no longer lingers on screen when the stroke
  that finished it moved entirely onto a picture underneath.

## 0.2.2 — 2026-09-05

### Fixed

- Reopening the app or the website now restores the saved session and opens
  the selected archive automatically. Supabase refreshes expired access tokens;
  connection failures show a retry action without erasing the saved archive.
  Explicit sign-out and a configured auto-lock still end the session.
- The sidebar shows the selected member's name beside the compact avatar switch
  when there is enough room, including macOS full screen and wider web sidebars.
  Portrait sizes, toolbar buttons and saved pane widths are unchanged.
- Desktop note rows have 8 px less left padding, moving icons, titles, previews
  and separators together. Gallery and phone layouts are unchanged.

The native macOS corners, transparency and vibrancy are unchanged. Disabling
native rounded corners removed the window controls during preview testing, so
that experiment was discarded.

## Changes through 0.2.1

### Fixed

- **The macOS download said it was damaged, and it was not.** The app was built
  with signing switched off entirely, which left the downloaded Electron
  binary's own signature over a bundle whose contents had since been replaced —
  a broken seal, which macOS reports as "damaged" and offers only the Bin for.
  The bundle is now sealed ad-hoc at build time, so the first launch is the
  ordinary refusal you answer once in Privacy & Security. Nobody has to remove
  the quarantine attribute from a terminal any more.
- **One background at a time.** With a picture of your own set, the folders
  column showed the desktop behind the window while the note showed your
  picture — two grounds side by side, which reads as a hole in the window rather
  than as a material. The system's material is now used only when Translucency
  is on and no picture has been chosen, and a picture runs under the whole
  window as it does in the browser. Translucency, which is off by default, now
  governs the surface it is named after.
- **Windows: the window no longer scrolls under its own title bar.** The band
  held for the caption buttons was measured outside the shell rather than
  inside it, so the page came out taller than the window by exactly that band.
  It also stays held open in full screen, where the buttons are gone.
- **Windows: menus are the application's own again**, rather than the operating
  system's — a system menu is drawn from the system's theme, not the palette
  you chose here.
- **Shortcuts are named after the keys on your keyboard.** The list, Settings,
  the ⋯ menu and the toolbar said ⌘ on machines that have none. The keys
  themselves always worked.

### Added

- **The window says when it is out of date.** A tab is always the version that
  was last deployed; an installed application can sit months behind without
  anything saying so. The desktop app now asks GitHub twice a working day
  whether a newer release exists, and says so on one line above "Lock & sign
  out" that opens the download page. The check runs in the main process, so the
  page's network policy is not widened to reach GitHub, and nothing is added to
  the preload bridge for the renderer to call — the answer arrives as a DOM
  event and the browser build never hears one.
- **A desktop window that behaves like one.** The application now ships as a
  macOS `.dmg` for Apple Silicon and a Windows installer, built on a tag, and
  the window has what a window has: a real menu bar whose every archive command
  presses the key the interface already answers to, the system's own text
  services (Emoji & Symbols, smart quotes, smart dashes, text replacement), a
  gutter for the three traffic lights that follows the leftmost column and
  disappears in full screen, a toolbar you can drag the window by, a title that
  names the note you are reading, and an icon cut to the platform's template
  carrying the count of unread remarks. None of it changes the interface: the
  same core mounts in a browser tab unchanged.
- **The swipe, in every scope.** A catalogue row answers a sideways push — a
  finger, or two fingers on a trackpad — and the action is a surface behind the
  row that the row uncovers as it travels. The push opens the row; the button it
  uncovers is what acts, so there is no distance that does anything and no flick
  that can archive a note you did not mean to. Left uncovers the destructive
  one, right the one that files it. The list deletes and archives, the Archive
  deletes and puts back, the Trash deletes for good and restores.
- **Notes worth reading, marked.** A dot on a catalogue row's leading slot says
  the note carries a remark this account has not read, so the badge in the
  sidebar has something findable under it.

- **Live collaborative documents.** Title and rich-text content now share one
  Yjs document served by Hocuspocus. Supabase still decides access through
  `archive_members`; Redis/Valkey connects overlapping server instances; an
  authorized open note keeps accepting edits offline and converges on
  reconnect. The toolbar reports Connecting, Live, Offline or Unavailable.
- **A picture per note.** Right-click a note and give it a photograph of its
  own, cut in the same round window the profile picture uses. It stands where
  the document glyph stands in the list, and beside the title on the page, so
  a note you recognise by sight no longer has to be read to be found. It is
  kept in the column the retired emoji icons used, in the archive's private
  image bucket like every other picture here.
- **Page covers in the existing interface.** A note may use one of six curated
  covers or a private uploaded image, reposition it vertically, and replace or
  remove it without rewriting the live document.
- **Operational collaboration service.** `/healthz` is dependency-free
  liveness, `/readyz` checks Supabase and optional Redis with timeouts, and CI
  runs the real local integration, multi-instance and Docker checks before
  publishing.
- **An archive for notes, and the first thing in this archive one member can
  keep from another.** Archive sits above Trash in the sidebar and is the other
  kind of leaving: a trashed note is read-only and on its way out, an archived
  note is filed off the folder list and still yours to edit. A note that is both
  reads as trashed. In Settings, "Keep archived notes private" withholds your
  archived notes from the other members — and it is a row-level policy, not a
  filtered list: `notes_member_select` calls
  `private.archived_note_visible()`, which reads `profiles.hide_archived` from
  the owner's own row, and the same predicate guards update and delete, because
  a row you cannot see must not be a row you can write. Hiding a list in the
  browser would have handed the rows over first. Bounded deliberately, and
  recorded in `SECURITY.md`: the other member's client cannot fetch the row,
  and nothing here is encrypted, so it hides a note from a member and never
  from the database. Default off — nothing visible today stops being visible.
- **A proofreader that runs on this device.** Select a passage and the Language
  tools menu will fix its spelling, grammar and punctuation using the browser's
  built-in model — the same family as the translator already there, so there is
  no API key, token store or remote request. The readout says how many
  corrections were applied, because replacing a passage silently leaves you
  unable to tell a clean paragraph from one the model declined to touch, and
  nothing to fix writes nothing at all: no undo step, no dirtied draft. It can
  be switched off in Settings, and then its row is absent from the menu rather
  than greyed out.
- **Small spelling fixes while writing.** When an unambiguous English
  contraction is completed, such as `doesnt`, it becomes `doesn't` directly in
  the editor. The list is deliberately conservative, lives entirely on the
  device, and stops correcting a spelling after doing so twice: a third use is
  the writer's choice, not something the editor fights forever.

- **Markdown in and out, which is the whole of the interoperability.** A note
  can be copied as Markdown or exported as a `.md` file from its ⋯ menu, and
  the list's ⋯ exports everything it is showing — a folder of `.md` files where
  the browser can write one, which is exactly what an Obsidian vault is, and
  one combined file where it cannot. `.md` files import back, taking their
  title from a leading `# heading` or from the filename. Copying is what Notion
  and Google Docs read from the clipboard, and Apple Notes has no API at all,
  so a file and a clipboard reach all three without an OAuth client secret, a
  token store, or the server this project does not have. Images and attachments
  leave as a `napp-image:` reference rather than as bytes: a note that leaves
  and comes back here is whole, and the same file in Obsidian shows a broken
  link where the picture was.
- **Who else is in the note you are writing.** With live presence on, the other
  member appears on the right of the note's own header — beside the save
  readout, which is the other thing there that describes the note rather than
  you — as a pill carrying their picture and a caret while they are actually
  typing. Their name is on the tooltip: that side of the toolbar also holds two
  buttons, and a name set there is squeezed past legibility. It is filtered to
  the note that is open, so the roster in Settings still answers "who is
  online" and the header answers the narrower question you have while writing.
  The presence payload gained `noteId` and a `typing` flag; the channel, its
  RLS and its mutuality are unchanged, so nothing renders unless both sides
  have presence on.
- **Taking a note back.** **Only I may write this**, in the ⋯ menu a note's
  other actions live in and on its row in the list, sets `notes.locked_by` — the
  one account that may write the note. It is a database rule, not a disabled
  button: `notes_editor_update` refuses the other member the row, the trash
  stamp and the lock itself, and the collaboration server asks the same question
  of the live document, which the service role writes and row level security
  therefore never sees. Remarks are deliberately outside it, because a remark
  about a passage is the use of locking one. Requires migration
  `20260902020000_note_write_lock`.
- **Taking a passage back.** The lock in the selection toolbar holds a sentence
  rather than a note. It is a mark in the note's own Yjs document, so it moves
  with the words the way a comment anchor does — and, living inside a document
  both members may write, it is the one boundary here no policy can hold. The
  collaboration server holds it: it remembers what every foreign lock covered
  before an update and puts it back if the update changed it, so a write under
  somebody else's lock reaches neither their tab nor Postgres. A passage
  somebody else holds is tinted and refuses the caret. What this is and is not
  worth is recorded in `SECURITY.md`.
- **A drawing in the note.** A sheet you draw on by hand, from the palette menu
  or `/drawing`, with six inks, undo and clear. The strokes are the block's own
  attribute — no upload, no Storage object, nothing that can be missing when the
  note is read — so a drawing travels with the document the way a paragraph
  does, and leaves in an exported file as inline SVG that renders in the vault
  it lands in.
- **Remarks.** A place in the sidebar, above Archive, holding the notes with a
  conversation nobody has resolved; a note leaves it the moment its last thread
  is dealt with, and opening one from there opens its conversation with it. The
  badge counts what the other member has said, in an open thread, since this
  **account** last looked — a timestamp per note carried in
  `profile_preferences`, with `localStorage` as the device's cache for the first
  paint. A dot on the row's leading slot says which notes those remarks are on.

### Changed

- **The workspace is three flush columns, not three floating cards.** Divided
  by a one-pixel seam that is also the resizer, under one band of chrome running
  the width of the window. The gutter and the two ten-pixel seams were 40 px of
  a narrow window spent on air.
- **Read watermarks belong to the account, not the device.** Installing the
  desktop app used to produce a badge for every conversation already read in the
  browser, with no way to clear it but opening every note again. The per-note
  stamps now travel in `profile_preferences`; they are the one field in that
  blob that is not last-write-wins, because a watermark's answer to "which of
  these two devices is right" is neither — it is the further one.
- **An edit shows up in about half the time.** The collaboration server's
  persistence debounce is 1000 ms rather than 2000, which was most of the wait
  before an edit existed for anybody; the client answers a burst of the
  resulting announcements with one snapshot read rather than one each.
- **The keep-awake schedule covers the rest of the day, not the hour.** GitHub
  fired the hourly job three times in twenty-four hours, leaving the
  collaboration server asleep through a thirteen-hour gap. Each run now pings
  until the window closes.

### Removed

- **The viewer role, from the interface.** An archive built for two writers has
  no honest answer to which of them is the reader, and the choice was offered at
  every invitation and on every roster row. It is gone from Settings, everybody
  who joins joins able to write, and every member the archive already held was
  promoted to `editor` by the migration. `archive_members.role`, its policies
  and `set_archive_member_role()` all still stand in Postgres, so an archive
  that ever wants a reader can still have one; the interface simply stops
  asking. What one member takes back from another is now a note or a passage.
- **Fourteen paragraphs of helper prose.** Explanations under menus, cards and
  settings sections, saying what the control above them already said — and
  ageing worse than it: three were still describing the viewer role. Status and
  error lines stay, being the interface answering rather than lecturing, and the
  reason a disabled control is disabled moved into the naming line the settings
  row already has.
- **The page icon.** An emoji or line symbol above the title said less about a
  note than a picture of it does, and the picker was a grid nobody returned to.
  The photograph above replaces it. Icons already chosen stop being displayed;
  the column still accepts their shape, so no stored row was invalidated.

### Fixed

- **A drawing was unreadable as a note's icon, in two different ways.** The
  thumbnail is now measured by where the ink actually is rather than by the
  sheet it was drawn on, so a sketch in one corner of a board no longer arrives
  in the list as four specks; and selecting the row no longer fills the slot
  with the accent colour, which on a pink palette painted a pastel drawing out
  of existence entirely. The note's own photograph already opted out of that
  fill; the drawing now does too.
- **Panes kept their stored width while the window shrank**, so the writing
  column took the whole difference: at 900 px it was 232 px wide and everything
  in its toolbar was printed on top of everything else. The shown widths are
  clamped to the room there is; the stored ones are untouched, so widening the
  window puts the panes back where they were.
- **The saved readout was printed over the last tool.** The strip is a
  three-column grid and the right-hand group needed 244 px in a 196 px track; a
  grid item wider than its track overflows rather than shrinking. The threshold
  that chooses one row or two is now the arithmetic that decides it.
- **A long-open window stopped hearing that rows had changed.** A Realtime
  channel does not survive a closed lid, and it fails silently — the edit landed
  in Postgres with the right stamp and the list beside it went on showing
  yesterday, which reads exactly like the save not working. The window now
  notices it has come back, on three signals: the page becoming visible, the
  network returning, and a clock that jumped, which is the only one that catches
  a laptop that slept with the window still "visible".
- **An announcement arriving mid-read was dropped.** The read already running
  had asked the database before that change, so the last word of a burst could
  sit unread until something else happened to move. It is repeated once now.
- **Two rows at the top of the window were out of true.** The scope switch and
  the search field beside it started 12 px apart, and the traffic-light gutter
  was tight enough that the avatar touched the green button.

- **A note with a cover would not scroll.** The run-out below the last line was
  padding on the scrolling box itself, which is `height: 100%` and
  `border-box`: once a cover left the editor shorter than that padding, the
  used height snapped up to the padding alone and the box overflowed the pane
  it was meant to fit, taking the end of the text below the clip. The padding
  belongs to the content, not to the box that scrolls it.
- **Change cover and Remove did nothing once a picture was set.** The cover
  captured the pointer on every press so the focal point could be dragged, and
  a captured pointer takes the click that follows with it — to the cover,
  never to the button under the finger.
- **Choosing a new cover threw its focal point back to the top.** The
  `background` shorthand was written beside `background-position`, and only the
  properties that changed are rewritten, so the shorthand quietly reset what
  the drag had set.
- **Giving a note a picture pushed the note down.** The row the photograph sits
  in was removed whenever it had nothing to show — no picture, and either a
  cover already set or no right to add one — so it stood at nothing, 41 or 47
  pixels deep depending on the note, and the date, the title and the whole body
  moved with it. The row is always drawn now, at the photograph's own 40
  pixels, so the picture arrives into space that was already reserved for it
  and the title sits at the same height in every combination of picture and
  cover.
- **An undone edit still said it had been edited.** Typing and returning a note
  exactly to its previous contents now cancels the queued save. If an autosave
  landed in the middle, restoring the old contents restores the prior edit time
  too, so the note neither moves nor claims a change that did not survive.
- **Every address but the root returned GitHub's own 404.** Pages serves files
  and the application is one file, so a refresh on `/napp/notes` (then
  `/note-sharing-app/notes` before the rename) found nothing and the reader had
  to walk back to the root. The build now also writes `404.html`, which is what
  Pages serves for an unknown path.
- **The controls on a note row were invisible until the pointer arrived.** Pin,
  restore and delete were `md:opacity-0`, so Trash in particular read as a list
  you could not act on. They are visible now.
- **The two muted inks were under AA.** `--ink-4` sat at 3.7:1 against the
  catalogue, which is why idle glyphs read as disabled. 4.9:1 and 6.5:1 now,
  and every metadata line in the app moves with them.
- **`theme-color` was nailed to the graphite default**, so the Paper theme drew
  a black band above a white app. It follows the reader's background.

- **Email confirmation is off, and no confirmation email ever arrived.**
  Supabase's built-in mail service only delivers to the project's own team
  addresses, so the message reached nobody else and no account could be
  finished. Confirmation is disabled at the owner's request.
  `20260830040000_invites_without_email_confirmation.sql` removes the matching
  `email_confirmed_at` check from `private.redeem_archive_invite()` — left in
  place it would have made every invitation permanently unclaimable. The
  address must still match the invited one, but it is no longer proof of owning
  that mailbox: the one-time token is now the whole of an invitation's secret.
  `SECURITY.md` states the trade and how to restore the earlier guarantee.
- **The confirmation email pointed at an old Vercel deployment.** The Supabase
  project's Site URL had never been aligned with `supabase/config.toml`, which
  already named `https://jacopo792.github.io/napp/` (then
  `https://jacopo792.github.io/note-sharing-app/`). `supabase
config push` aligned it; the redirect allow-list now holds only that origin
  and localhost. Email confirmation stays on — `private.redeem_archive_invite()`
  refuses a caller whose `email_confirmed_at` is null, so turning it off would
  make invitations unclaimable.
- **A long address ran off the confirmation card.** It was set as the heading at
  display size, and an email has no spaces to wrap at. The heading is
  "Confirm your address" now and the address sits below it at reading size,
  allowed to break anywhere.
- **Links could not be clicked.** `openOnClick` was false, so clicking a link put
  a caret inside its text instead of opening it. A plain click opens the target
  in a new tab, with `rel="noopener noreferrer nofollow"`; editing a link goes
  through the toolbar's own fields.

- **Account creation.** Signing up failed with "Database error saving new user".
  The Supabase starter scaffold's `on_auth_user_created` trigger had survived the
  rename of `public.profiles` and still inserted into columns that had not
  existed since `20260829180000_member_profiles`, so every insert into
  `auth.users` raised inside it. `20260830020000_two_seat_archive.sql` drops the
  trigger and its function; the client's own `ensureProfile()` already wrote the
  profile row.

### Added

- **A two-seat rule enforced by the database.** `archives.seat_limit` defaults to
  `2` (accepting `1`-`8`), a `before insert` trigger on `archive_members` refuses
  the row past it, and `private.issue_archive_invite()` counts members plus
  unclaimed, unexpired invitations before issuing, so an unredeemable link is
  never created. Settings closes the form on the same arithmetic.
- **Withdrawing an invitation.** `revoke_archive_invite()` removes an unclaimed
  row after the same editor check that issuing makes, which destroys the stored
  digest, kills the link immediately, and returns the seat it was holding.
- **Sending an invitation by email.** A finished invitation offers the same
  one-time token two ways in the same place: copied, or handed to a `mailto:`
  the member's own mail app composes and sends. Nothing of ours receives it.
- **Members as a Settings section.** Roster, seats, pending invitations and the
  invite form move out of Security into their own section, opening on the seat
  count.
- **Placing the avatar.** A picture is dragged and zoomed behind a round window
  before upload, and the square that is uploaded is computed from the same three
  numbers the preview is drawn with, instead of being cut from the middle of the
  file. `src/lib/image.test.ts` covers the mapping.

### Changed

- **The login page separates its two modes.** Sign in and Create account are tabs
  at the top of the card, and the heading, sub-line, submit label and footnote
  belong to the tab showing. Both fields have a show/hide control. The
  confirmation state says what the emailed link does, that signing in comes after
  it, and where the archive comes from - without enumerating whether the address
  could be created.
- **Settings rows share one shape.** The profile picture became a row like the
  others, so every label starts at one x and every value ends at another; the
  notices in Members took the same card shape, and a section label after a card
  has room above it.

### Performance and visual

- `--shadow-soft` is a contact hairline plus a negatively spread pass instead of
  a 40 px blur spread evenly around every card, which over a wallpaper read as
  soot ringing the pane.
- The sidebar header no longer paints an opaque band across a translucent column,
  and the scope switch tints its track instead of plating it with a colour darker
  than the column holding it.
- Toolbars inside an already-translucent, already-blurred pane take neither the
  second coat nor the second `backdrop-filter`: one fewer full compositing pass
  per frame each, and no darker strip across the top of the column.
- The wallpaper layer declares `filter: none` at blur 0 rather than `blur(0)`,
  which was still promoting a viewport-sized fixed layer and running a pass.
- **Opening a note no longer builds a WebSocket to open it.** Each note was
  given a provider constructed from a URL, so it built and destroyed a
  connection of its own: a TCP handshake, a TLS handshake and a token round
  trip stood between the click and the first character, every time. One
  `HocuspocusProviderWebsocket` now serves the session and every note is
  multiplexed over it by document name, which is what the transport was always
  able to do. Measured against a live server, five notes cost five connections
  before and share one now: the count stops tracking the number of notes and
  moves only when the server itself closes the connection. Holding it open
  earns as much again: the collaboration instance sleeps when idle and takes
  about fifty seconds to wake, and an open socket is never idle, so that wait
  is paid once at sign-in instead of at whichever note switch happens to follow
  a quarter hour of reading.
  Authorization is unchanged — it was always per document, never per socket.
- A nickname arriving from the profile, or the presence preference being
  toggled, no longer tears the connection down and redoes the handshake. Both
  left the connection effect for one of their own.
- **Comments on a passage.** Select some text, press the comment button in the
  selection's own toolbar, and say what you think about it. The passage keeps a
  dashed underline; the panel beside the page holds the conversation, with
  replies, resolving, reopening, and deleting your own remarks.
  What ties a remark to the words is a mark in the note's own Yjs document, not
  a stored offset — so the passage keeps its comment through every edit either
  person makes above it, and converges the way the rest of the text does. The
  remarks themselves are rows in `note_comments`, under the same rule as the
  notes: members read, editors write, only the author deletes, and the author
  and the body of a remark cannot be rewritten afterwards. Markdown export
  carries the words and not the thread — a reader in Obsidian has no comment to
  open.
- **Add cover moves into the toolbar**, with the page's other controls. It was
  the one thing standing in the reading column that was not the note, and it
  never quite lined up with the column it stood in.
- **The time above a title is centred again.** On the left it joined the queue
  of things all starting at the same edge and made the head of the page read as
  one thin single-file line; over the measure it is a caption.
- **A note opens from this device, not from Frankfurt.** The editor waited for
  the collaboration server to authorize and sync before it would mount, so on
  the free plan — which sleeps after fifteen idle minutes — opening a note
  after a break meant about fifty seconds of empty page. The words are already
  on this machine, in the same IndexedDB Yjs store that has always been there,
  so they go on screen at once and the socket connects behind them.
  Nothing is granted by the cache. What permits a note to be drawn is Postgres:
  an editor is built only for a note present in the catalogue row level
  security returned for this session, so a former member, a signed-out browser
  or an offline tab with a stale store is handed no row and gets no editor.
  Writing is still the collaboration server's decision, on every message. An
  empty store is not a hit — an empty editor is worse than the bars that stand
  in for one — and because the store fills the _same_ document the server will
  update, its arrival is a merge into a live editor rather than the second
  build of a second document that once made the text paint twice.
- **Pictures are fetched once, not once per visit.** Note photographs and
  covers were held in a map that lived as long as the tab, so every reload sent
  the whole catalogue's pictures back to Storage in eu-west-1 — a fresh TLS
  handshake and about a third of a second each. They are kept in the Cache API
  now: measured in the browser, a cached picture is a 0.1 ms read instead.
- **The catalogue is not re-downloaded to draw a list.** `loadArchive` already
  refused to re-fetch a note whose version had not moved, but the versions
  lived only in memory, so every reload declared every note stale and pulled
  `title`, `body` and the entire Tiptap `content` of all of them in one query.
  The versioned cache is written to IndexedDB and read back beside the queries
  it saves, so a note crosses the wire when its version moves and not other-
  wise. It is emptied on sign-out.
- **Opening a note asks the archive two questions instead of three.** The
  collaboration server ran `getUser`, then the note, then membership and
  profile, each waiting for an id the one before produced. Only membership
  genuinely waits — it needs the archive the note turned out to belong to — so
  the rest now leave together. `getUser` still runs and still decides.
- **The other reader's caret never appeared while you wrote.** `onEdited` —
  which raises the "is writing" flag — sat in the branch taken only when
  collaboration is off, in both the body and the title. With collaboration on,
  which is always, typing announced nothing at all. Local document changes now
  raise it, and changes arriving from the other person do not: those carry
  `ySyncPluginKey`, and announcing on them would tell somebody you were writing
  because they were.
- **The tailpiece under a note is a rule and a lozenge.** It was a botanical
  plate drawn at 200x260 and asked to be 58 pixels wide at 16% opacity, which
  is a smudge, and it restaged its petal-by-petal draw on every note switch —
  motion that arrives each time you change page is motion you end up watching
  instead of reading. A hairline that fades at both ends, broken for a small
  lozenge, says "the note ends here" and says it legibly. The drawings stay on
  the sign-in screen, where they are given room.

### Removed

- The word-and-character metrics subsystem in the draft store - a second listener
  map, a per-note throttle timer, a counted-body cache and two counting helpers -
  which fed a readout the Tiptap editor no longer has. Typing a body now
  re-renders nothing at all. With it went `WorkspaceFooter`, `formatCount`,
  `countChars`, `isVirtualScope` and seven CSS rules for classes no component
  names.

### Editor (carried from the Tiptap migration)

- Replaced the source-text editor with a structured Tiptap document, including
  formatting, colours, checklists, editable tables, private media nodes and a
  reversible import path for existing notes.
- Added clipboard image insertion and concise table controls for deleting the
  selected row, column or table.
- Opening or focusing a note no longer emits an editor update or changes its
  modification time; only document-changing transactions enter the save queue.
- Organized the editor domain under `src/features/editor/`: four focused UI
  components and five small domain modules. `NoteList`, `Sidebar`,
  `WorkspaceMenus` and `notes.tsx` remain in their existing domains.
- Renamed the `preview` npm script to `preview:dist`; `preview:ui` remains the
  credential-free fixture on `localhost:5199`.
- Secured the Realtime Presence channel: `presence:<archiveId>` is now joined
  with `config.private = true` and the server allows `extension = 'presence'`
  only to members via `private.presence_archive_id()` in
  `supabase/migrations/20260829250000_private_archive_presence.sql` (`SELECT` to
  receive, `INSERT` to publish). Postgres Changes subscriptions remain public
  channels filtered by table RLS; `private_only` is not enabled globally.

## 2026-08-29 — Accounts, invitations, roles, avatars and private presence

### Added

- Public signup and email confirmation: the login route gains a sign-up mode with
  a neutral "check your email" confirmation state that does not enumerate
  addresses, and `ensure_personal_archive()` creates a personal archive
  atomically on first sign-in behind `private.bootstrap_personal_archive()`
  with an advisory lock.
- Multi-archive sign-in: `restoreSession` returns an archive chooser when the
  account holds more than one membership, instead of the old
  exactly-one-membership error.
- Archive invitations: `private.issue_archive_invite` returns a 64-hex raw token
  once and stores only its SHA-256 digest for seven days; `private.redeem_archive_invite`
  checks `auth.users.email_confirmed_at` and the lower-cased address before
  inserting `archive_members`. Re-inviting an unclaimed address rewrites the
  same row. The browser never resolves an email to a user id. Settings exposes a
  copyable link and the login flow can redeem an `?invite=` token.
- Explicit `editor` / `viewer` archive roles: `private.can_write_archive()` and
  the invitation / role RPCs enforce that only editors may write `archives`,
  `notes`, `folders`, `tags`, `note_tags` and `note-images`; viewers read
  everything but writes, invites and role changes are rejected, and the last
  editor cannot be demoted. Direct inserts/updates/deletes on
  `archive_members` are revoked; `create_archive_invite` requires a role choice.
- A roster of visible members and avatars: `public.profiles` (`nickname`,
  `avatar_object`) plus the private `avatars` bucket (`<userId>/<objectId>`),
  `private.shares_archive()` for reads, self-only writes, `src/lib/avatarCache.ts`
  with one object URL per avatar and Realtime updates, and a member list in
  Settings and avatar-framed segments in the scope switch.
- Mutual live presence: off by default, the client joins `presence:<archiveId>`
  only while broadcasting `{ userId, onlineAt }` and `realtime.messages` policies
  for `extension = 'presence'` (via `private.presence_archive_id()`) restrict it
  to members — `SELECT` to receive, `INSERT` to publish — on a private channel
  (`config.private = true`). The server derives the archive from
  `realtime.topic()`; Postgres Changes subscriptions are unchanged.
- Private vulnerability reporting and `SECURITY.md` with the Auth/RLS/Storage
  boundary as deployed.

### Changed

- `supabase/migrations/20260829220000_personal_archive_bootstrap.sql`,
  `…230000_archive_invitations.sql` and `…240000_archive_roles.sql` applied;
  the invitation RPC now carries a required `role`, and `archive_members` and
  `archive_invites` carry a `role` column with `editor`/`viewer` checks.
- Membership semantics clarified everywhere: every member can read; only editors
  write. Documentation (`README`, `PRODUCT`, `CLAUDE`, `DESIGN`) reflects the
  new signup, multi-archive, invitation, role, avatar and presence behavior, and
  the editor's new module location.

### Security

- `archive_members`, `archives`, `notes`, `folders`, `tags`, `note_tags` and
  `note-images` now enforce editor writes via `private.can_write_archive()`; the
  role assignment path is limited to `set_archive_member_role()` with a last-editor
  guard.
- `archive_invites` is member-select-only; writes go through security-definer
  functions that hash the token with `sha256`.
- `realtime.messages` now limits `presence` to archive members.
- Direct `archive_members` writes revoked for `authenticated`.

## 2026-08-29 — Public foundation

### Added

- Account profiles with nicknames and private avatar storage.
- Right-click menus for notes, folders, and the note page.
- Pull-request checks for lint, typecheck, tests, and production builds.
- A credential-free in-memory interface preview for contributors.
- GPL-3.0-or-later licensing and contributor documentation.

### Changed

- Replaced the two-person archive fixture with a roster of account members and
  one organizational scope per member.
- Rebuilt Settings around account, security, appearance, and reading sections.
- Renamed persistence states to Unsaved, Saving, Saved, Updated elsewhere, and
  Save failed, with stable toolbar geometry.
- Removed the retired encrypted client format and raw archive keys from browser
  storage after verifying that notes and files had already moved to ordinary
  account-protected storage.

### Fixed

- Kept toolbar controls from overlapping at narrow editor widths.
- Restored whole-pixel hairlines and overlay scrollbars.
- Corrected profile layout on phones and reduced-motion behavior in menus.
- Preserved production compatibility while retired database columns were
  removed after, rather than before, the compatible client deployment.

## 2026-08-28 — Supabase archive

### Added

- Supabase Auth, Postgres, Realtime, and private Storage as the application
  backend.
- Cross-account archive membership enforced by row-level security.
- Mobile navigation, Trash, PDF attachments, image paste, folders, tags,
  pinning, search, themes, wallpapers, and reading controls.

### Changed

- Replaced the legacy GitHub data branch with Supabase persistence while
  retaining the original branch as a migration backup.
