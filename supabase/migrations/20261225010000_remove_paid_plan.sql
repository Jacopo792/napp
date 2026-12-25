-- Every account has every feature, under the same limits. Free, Plus, the
-- trial and the Stripe and App Store purchase records are gone. Groups of up
-- to eight, any number of groups, books, the whole version history and named
-- versions work for everybody again, and a group that turned view only when a
-- trial ended can be edited.
--
-- The four tables behind the plan stay, unused: the collaboration server
-- released before this migration reads `account_entitlements` to say it is
-- ready, and has to be replaced before the table can go.

-- 1. The rules that asked for a plan.
drop policy plan_history_select on public.note_versions;
drop policy plan_named_history_insert on public.note_versions;
drop policy plan_chat_reaction_delete on public.archive_message_reactions;
drop policy plan_comment_reaction_delete on public.note_comment_reactions;
drop policy plan_sticker_delete on public.archive_stickers;
drop policy plan_media_delete on storage.objects;
drop trigger guard_document_kind on public.archives;
drop trigger start_account_trial on auth.users;

-- 2. The functions that asked for one, as they stand without the question.
create or replace function private.can_write_archive(target_archive_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $writer$
  select private.account_write_allowed() and private.is_archive_member(target_archive_id)
    and (private.account_can_share() or not exists (
      select 1 from public.archive_members where archive_id = target_archive_id and user_id <> (select auth.uid())
    ))
    and exists (select 1 from public.archive_members
      where archive_id = target_archive_id and user_id = (select auth.uid()) and role = 'editor');
$writer$;

create or replace function private.archive_seat_limit(target_archive_id uuid)
returns smallint language sql stable security definer set search_path = ''
as $seat_limit$
  select coalesce((select seat_limit from public.archives where id = target_archive_id), 2::smallint);
$seat_limit$;

-- `a_lock_archive_for_seating` has already taken the archive's row, so two
-- claims for the last seat count one after the other.
create or replace function private.enforce_archive_seats()
returns trigger language plpgsql security definer set search_path = ''
as $seats$
begin
  if exists (select 1 from public.archive_members
    where archive_id = new.archive_id and user_id = new.user_id) then
    return new;
  end if;
  if (select count(*) from public.archive_members where archive_id = new.archive_id)
     >= private.archive_seat_limit(new.archive_id) then
    raise check_violation using message = 'This archive is full';
  end if;
  return new;
end;
$seats$;

create or replace function private.issue_archive_invite(
  target_archive_id uuid,
  target_email text,
  target_role text
)
returns text
language plpgsql
security definer
set search_path = ''
as $issue_seats$
declare
  current_user_id uuid := (select auth.uid());
  normalized_email text := lower(pg_catalog.btrim(target_email));
  raw_token text := pg_catalog.encode(extensions.gen_random_bytes(32), 'hex');
  hashed_token bytea := extensions.digest(raw_token, 'sha256');
begin
  -- Serializes issuance, including token rotation, with the daily count below.
  perform 1 from public.archives where id = target_archive_id for update;
  if not private.account_can_share()
     or not private.can_write_archive(target_archive_id) then
    raise insufficient_privilege using message = 'A confirmed email and editor role are required';
  end if;

  if target_role not in ('editor', 'viewer') then
    raise invalid_parameter_value using message = 'Role must be editor or viewer';
  end if;

  if char_length(normalized_email) < 3
     or char_length(normalized_email) > 320
     or pg_catalog.strpos(normalized_email, '@') < 2 then
    raise invalid_parameter_value using message = 'Enter a valid email address';
  end if;

  if private.archive_seats_taken(target_archive_id, normalized_email)
     >= private.archive_seat_limit(target_archive_id) then
    raise check_violation using
      message = 'This archive is full. Remove a member or let an invitation expire first.';
  end if;

  delete from private.archive_invite_issuances
    where archive_id = target_archive_id and issued_at <= now() - interval '1 day';
  if (select count(*) from private.archive_invite_issuances where archive_id = target_archive_id) >= 20 then
    raise sqlstate 'PT429' using message = 'This archive has reached its daily invitation limit';
  end if;
  insert into private.archive_invite_issuances(archive_id) values (target_archive_id);

  update public.archive_invites
  set token_hash = hashed_token,
      role = target_role,
      invited_by = current_user_id,
      created_at = now(),
      expires_at = now() + interval '7 days'
  where archive_id = target_archive_id
    and lower(email) = normalized_email
    and claimed_at is null;

  if not found then
    insert into public.archive_invites (
      archive_id, email, token_hash, invited_by, role
    ) values (
      target_archive_id, normalized_email, hashed_token, current_user_id, target_role
    );
  end if;

  return raw_token;
end;
$issue_seats$;

create or replace function private.redeem_archive_invite(invite_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $redeem$
declare
  current_user_id uuid := (select auth.uid());
  caller_email text;
  invitation public.archive_invites%rowtype;
begin
  if not private.account_can_share() then
    raise insufficient_privilege using message = 'Confirm your email and accept the policies to claim an invitation';
  end if;
  if invite_token !~ '^[0-9a-f]{64}$' then
    raise invalid_parameter_value using message = 'Invitation is invalid or expired';
  end if;

  -- The archive before the invitation, the order issuing one takes them in.
  perform 1 from public.archives where id = (
    select archive_id from public.archive_invites
    where token_hash = extensions.digest(invite_token, 'sha256')
  ) for update;

  select * into invitation
  from public.archive_invites
  where token_hash = extensions.digest(invite_token, 'sha256')
  for update;

  if invitation.id is null or invitation.expires_at <= now() then
    raise invalid_parameter_value using message = 'Invitation is invalid or expired';
  end if;
  if invitation.claimed_at is not null then
    if invitation.claimed_by = current_user_id then
      return invitation.archive_id;
    end if;
    raise invalid_parameter_value using message = 'Invitation is invalid or expired';
  end if;

  select lower(member.email) into caller_email
  from auth.users as member
  where member.id = current_user_id and member.email_confirmed_at is not null;

  if caller_email is null or caller_email <> lower(invitation.email) then
    raise insufficient_privilege using message = 'Invitation belongs to another account';
  end if;

  insert into public.archive_members (archive_id, user_id, role)
  values (invitation.archive_id, current_user_id, invitation.role)
  on conflict (archive_id, user_id) do nothing;

  update public.archive_invites
  set claimed_at = now(), claimed_by = current_user_id
  where id = invitation.id;

  perform private.discard_empty_default_archive(current_user_id, invitation.archive_id);
  perform private.discard_empty_default_archive(invitation.invited_by, invitation.archive_id);
  return invitation.archive_id;
end;
$redeem$;

create or replace function private.create_archive(archive_name text)
returns uuid language plpgsql security definer set search_path = ''
as $safe_create_archive$
declare caller uuid := (select auth.uid()); result uuid; candidate uuid;
begin
  if not private.account_can_share() then
    raise insufficient_privilege using message = 'Confirm your email to create a group';
  end if;
  if btrim(coalesce(archive_name,'')) = '' or char_length(btrim(archive_name)) > 80 then
    raise check_violation using message = 'An archive needs a name of up to 80 characters';
  end if;
  insert into public.archives(name,settings) values(btrim(archive_name),'{}') returning id into result;
  insert into public.archive_members(archive_id,user_id) values(result,caller);
  for candidate in
    select distinct other.user_id from public.archive_members mine
      join public.archive_members other using(archive_id)
      where mine.user_id = caller and other.user_id <> caller
        and private.people_not_blocked(other.user_id)
        and exists (select 1 from auth.users u where u.id = other.user_id
          and not u.is_anonymous and u.email_confirmed_at is not null
          and coalesce(u.banned_until <= statement_timestamp(), true))
        and not exists (select 1 from private.suspended_accounts where user_id = other.user_id)
      order by other.user_id
  loop
    exit when (select count(*) from public.archive_members where archive_id = result) >= 8;
    if not exists (select 1 from public.user_blocks b
      join public.archive_members seated on seated.archive_id = result
      where (b.blocker_id = candidate and b.blocked_id = seated.user_id)
        or (b.blocked_id = candidate and b.blocker_id = seated.user_id)) then
      insert into public.archive_members(archive_id,user_id) values(result,candidate) on conflict do nothing;
    end if;
  end loop;
  return result;
end;
$safe_create_archive$;

create or replace function private.archive_deletion_refusal(target_archive_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $refusal$
declare
  current_user_id uuid := (select auth.uid());
begin
  if not private.account_write_allowed() then
    return 'This account cannot delete a group';
  end if;
  if not exists (
    select 1 from public.archive_members
    where archive_id = target_archive_id and user_id = current_user_id
  ) then
    return 'You are not in this archive';
  end if;
  if exists (
    select 1 from public.archive_members
    where archive_id = target_archive_id and user_id <> current_user_id
  ) and not exists (
    select 1 from public.archives
    where id = target_archive_id and created_by = current_user_id
  ) then
    return 'Only whoever made this archive can delete it while others are in it';
  end if;
  if not exists (
    select 1 from public.archive_members
    where user_id = current_user_id and archive_id <> target_archive_id
  ) then
    return 'This is your only archive';
  end if;
  -- deleteSpace removes Storage files before asking Postgres to drop the
  -- archive. Refuse up front while any source or child row must be kept.
  if exists (select 1 from private.safety_reports r where r.legal_hold and (
    exists (select 1 from public.notes n where n.id = r.note_id and n.archive_id = target_archive_id)
    or exists (select 1 from public.archive_messages m where m.id = r.message_id and m.archive_id = target_archive_id)
    or exists (select 1 from public.archive_stickers s where s.id = r.sticker_id and s.archive_id = target_archive_id)
  )) or exists (
    select 1 from private.safety_evidence_objects e join private.safety_reports r on r.id = e.report_id
    where e.source_bucket in ('note-images','chat-media')
      and e.source_name collate "C" like target_archive_id::text || '/%'
      and (e.copied_at is null or r.legal_hold)
  ) or exists (
    select 1 from private.safety_scan_queue q where q.bucket_id in ('note-images','chat-media')
      and q.object_name collate "C" like target_archive_id::text || '/%'
  ) or exists (
    select 1 from storage.objects o join private.account_legal_holds h
      on (o.owner = h.user_id or o.owner_id = h.user_id::text)
    where o.bucket_id in ('note-images','chat-media')
      and o.name collate "C" like target_archive_id::text || '/%'
  ) then
    return 'This group has files or content that must be preserved';
  end if;
  return null;
end;
$refusal$;

create or replace function public.save_restore_checkpoint(target_note_id uuid, snapshot_title text, snapshot_content jsonb, snapshot_label text)
returns public.note_versions language plpgsql security definer set search_path = ''
as $checkpoint$
declare target_archive_id uuid; checkpoint public.note_versions;
begin
  select n.archive_id into target_archive_id from public.notes n
  where n.id = target_note_id and n.trashed_at is null
    and (n.locked_by is null or n.locked_by = (select auth.uid()))
    and private.safety_note_visible(n.id)
    and private.people_not_blocked(n.owner_id)
    and private.people_not_blocked(n.author_id)
    and private.archived_note_visible(n.owner_id, n.archived_at);
  if not private.can_write_archive(target_archive_id) then
    raise insufficient_privilege using message = 'This note is view only';
  end if;
  insert into public.note_versions(archive_id, note_id, author_ids, title, content, label)
  values (target_archive_id, target_note_id, array[(select auth.uid())], snapshot_title, snapshot_content, snapshot_label)
  returning * into checkpoint;
  return checkpoint;
end;
$checkpoint$;

-- 3. One storage ceiling for everybody, the higher of the two there were. It
--    keeps a single account from filling the project, nothing else.
alter function private.billing_owner(public.archives) rename to archive_owner;

create or replace function private.enforce_archive_storage_quota()
returns trigger language plpgsql security definer set search_path = ''
as $quota$
declare
  account_limit constant bigint := 20000000000;
  archive_limit constant bigint := 5000000000;
  archive uuid := private.storage_archive_id(new.name);
  uploader uuid := coalesce(new.owner, new.owner_id::uuid, auth.uid());
  charged uuid;
  byte_count bigint := (new.metadata->>'size')::bigint;
  account_used numeric;
  archive_used numeric;
begin
  if new.bucket_id not in ('note-images', 'chat-media', 'avatars') then return new; end if;
  if new.bucket_id in ('note-images', 'chat-media') then
    select private.archive_owner(a) into charged from public.archives a where a.id = archive;
  end if;
  -- Storage's permission probe can omit metadata. Finalization supplies size.
  if byte_count is null then return new; end if;
  if byte_count < 0 then raise check_violation using message = 'Invalid object size'; end if;
  -- Lock accounts in the same order for all uploads, then the archive.
  perform pg_advisory_xact_lock(hashtextextended(account::text, 3))
    from (select distinct unnest(array[uploader, charged]) as account) accounts
    where account is not null order by account;
  if archive is not null and charged is not null then
    perform pg_advisory_xact_lock(hashtextextended(archive::text, 4));
  end if;

  if uploader is not null then
    select coalesce(sum((o.metadata->>'size')::bigint),0) into account_used
    from storage.objects o
    where (o.owner_id = uploader::text or o.owner = uploader)
      and o.bucket_id in ('note-images','chat-media','avatars') and o.id <> new.id;
    if account_used + byte_count > account_limit then
      raise sqlstate 'PT413' using message = 'This account has reached its storage limit';
    end if;
  end if;

  if charged is not null then
    select coalesce(sum((o.metadata->>'size')::bigint),0),
      coalesce(sum((o.metadata->>'size')::bigint) filter (where a.id = archive),0)
    into account_used, archive_used
    from public.archives a join storage.objects o on o.name collate "C" like a.id::text || '/%'
    where private.archive_owner(a) = charged
      and o.bucket_id in ('note-images','chat-media') and o.id <> new.id
      and (o.bucket_id,o.name) <> (new.bucket_id,new.name);
    if account_used + byte_count > account_limit then
      raise sqlstate 'PT413' using message = 'This archive owner has reached their storage limit';
    end if;
    if archive_used + byte_count > archive_limit then
      raise sqlstate 'PT413' using message = 'This archive has reached its storage limit';
    end if;
  end if;
  return new;
end;
$quota$;

-- 4. What the caller may do in an archive right now: `editor`, `viewer`, or
--    null for anybody who is not an active member. It checks the live
--    suspension, Auth ban, session and confirmed address, which a role read
--    from `archive_members` does not. The collaboration server asks it before
--    opening a note and to say it is ready.
create function public.archive_role(target_archive_id uuid)
returns text language sql stable security definer set search_path = ''
as $archive_role$
  select case
    when private.can_write_archive(target_archive_id) then 'editor'
    when private.is_archive_member(target_archive_id) then 'viewer'
  end;
$archive_role$;
revoke all on function public.archive_role(uuid) from public, anon;
grant execute on function public.archive_role(uuid) to authenticated, service_role;

-- 5. Installed apps up to 1.0.3 still ask these two what is included, and lock
--    books, seats and named versions without an answer. The answer is
--    everything. Drop both once those versions are no longer in use.
create or replace function public.my_plan()
returns jsonb language sql stable set search_path = ''
as $my_plan$
  select jsonb_build_object('plan', 'plus', 'trial_ends_at', null, 'days_left', null,
    'access_ends_at', null);
$my_plan$;

create or replace function public.archive_plan(target_archive_id uuid)
returns jsonb language sql stable security definer set search_path = ''
as $archive_plan$
  select jsonb_build_object('plan', 'plus', 'plan_writable', true, 'can_write', role = 'editor',
    'seat_limit', private.archive_seat_limit(target_archive_id), 'remaining_ms', null)
  from (select public.archive_role(target_archive_id) as role) caller
  where role is not null;
$archive_plan$;

-- 6. Nothing calls the rest.
drop function private.guard_document_kind();
drop function private.start_account_trial();
drop function private.trial_address_hash(text);
drop function private.check_free_group_capacity(uuid);
drop function private.lock_group_capacity(uuid);
drop function private.archive_plan_writable(uuid);
drop function private.archive_has_plus(uuid);
drop function private.free_writable_group(uuid);
drop function public.claim_trial_reminders();
drop function public.complete_trial_reminder(uuid);
drop function public.prepare_stripe_billing(uuid);
drop function public.bind_stripe_customer(uuid, text);
drop function public.record_stripe_paid_period(text, text, timestamptz);
drop function public.end_stripe_period(text);
drop function public.record_apple_period(uuid, text, timestamptz, boolean);
drop function private.effective_plan(uuid);
drop function private.plan_deadline(public.account_entitlements);
