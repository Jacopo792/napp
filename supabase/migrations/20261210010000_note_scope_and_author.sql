-- The owner is the member whose notebook contains the note. The author is
-- the account that created it, which may be a different archive member.
do $backfill_note_author$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'notes' and column_name = 'author_id'
  ) then
    alter table public.notes add column author_id uuid references auth.users(id) on delete set null;
    update public.notes set author_id = owner_id where owner_id is not null;
  end if;
end;
$backfill_note_author$;

create index if not exists notes_author_id_idx on public.notes(author_id) where author_id is not null;

create or replace function private.keep_note_author()
returns trigger language plpgsql set search_path = ''
as $keep_note_author$
begin
  if (select auth.role()) = 'authenticated' then
    if tg_op = 'INSERT' then
      new.author_id := (select auth.uid());
      new.owner_id := coalesce(new.owner_id, new.author_id);
    else
      new.author_id := old.author_id;
      new.owner_id := old.owner_id;
    end if;
  elsif tg_op = 'INSERT' then
    new.author_id := coalesce(new.author_id, new.owner_id);
  end if;
  return new;
end;
$keep_note_author$;

-- Editors can file notes under a current member of the same archive. The
-- existing write check and block filter still apply to every insert.
alter policy notes_editor_insert on public.notes
  with check (
    (select private.can_write_archive(archive_id))
    and exists (
      select 1 from public.archive_members member
      where member.archive_id = notes.archive_id and member.user_id = notes.owner_id
    )
  );

alter policy notes_safety_filter on public.notes
  using (
    private.people_not_blocked(owner_id) and private.people_not_blocked(author_id)
    and private.safety_note_visible(id)
  )
  with check (
    private.people_not_blocked(owner_id) and private.people_not_blocked(author_id)
    and private.safety_note_visible(id)
  );

create or replace function public.report_safety_issue(reason_code text, target_note_id uuid default null,
  target_user_id uuid default null, target_comment_id uuid default null,
  report_details text default '', target_message_id uuid default null, target_sticker_id uuid default null)
returns uuid language plpgsql security definer set search_path = ''
as $report_safety$
declare
  caller uuid := (select auth.uid());
  target_note public.notes%rowtype;
  target_comment public.note_comments%rowtype;
  target_message public.archive_messages%rowtype;
  target_sticker public.archive_stickers%rowtype;
  report_id uuid;
  captured jsonb := '{}'::jsonb;
  reported_user uuid := target_user_id;
begin
  if not private.account_write_allowed() then
    raise insufficient_privilege using message = 'Sign in again';
  end if;
  if reason_code = 'spam' and not private.account_can_share() then
    raise insufficient_privilege using message = 'A confirmed email is required to report spam';
  end if;
  if reason_code not in ('harassment','sexual_content','hate','violence','illegal','spam','other','child_safety')
    or char_length(coalesce(report_details,'')) > 2000 then
    raise check_violation using message = 'Choose a reason and use up to 2000 characters';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('report:' || caller::text, 0));
  if num_nonnulls(target_note_id, target_message_id, target_sticker_id) > 1
    or (target_comment_id is not null and target_note_id is null) then
    raise check_violation using message = 'Choose one item to report';
  end if;
  if target_note_id is not null then
    select * into target_note from public.notes where id = target_note_id;
    if not found or not private.is_archive_member(target_note.archive_id)
      or not private.archived_note_visible(target_note.owner_id, target_note.archived_at)
      or not private.people_not_blocked(target_note.owner_id)
      or not private.people_not_blocked(target_note.author_id) then
      raise insufficient_privilege using message = 'This note is not available to report';
    end if;
    captured := jsonb_build_object('note',to_jsonb(target_note));
    reported_user := target_note.author_id;
  end if;
  if target_comment_id is not null then
    select * into target_comment from public.note_comments where id = target_comment_id and note_id = target_note_id;
    if not found or not private.safety_comment_visible(target_comment.id)
      or not private.people_not_blocked(target_comment.author_id) then
      raise insufficient_privilege using message = 'This comment is not available to report';
    end if;
    captured := jsonb_build_object('comment',to_jsonb(target_comment));
    reported_user := target_comment.author_id;
  end if;
  if target_message_id is not null then
    select * into target_message from public.archive_messages where id = target_message_id;
    if not found or not private.is_archive_member(target_message.archive_id)
      or not private.people_not_blocked(target_message.author_id) then
      raise insufficient_privilege using message = 'This message is not available to report';
    end if;
    captured := captured || jsonb_build_object('message',to_jsonb(target_message));
    reported_user := target_message.author_id;
  end if;
  if target_sticker_id is not null then
    if num_nonnulls(target_note_id, target_comment_id, target_message_id, target_user_id) <> 0 then
      raise check_violation using message = 'Choose one item to report';
    end if;
    select * into target_sticker from public.archive_stickers where id = target_sticker_id;
    if not found or not private.safety_sticker_visible(target_sticker.id)
      or not private.is_archive_member(target_sticker.archive_id)
      or not private.people_not_blocked(target_sticker.owner_id) then
      raise insufficient_privilege using message = 'This sticker is not available to report';
    end if;
    captured := jsonb_build_object('sticker',to_jsonb(target_sticker));
    reported_user := target_sticker.owner_id;
  end if;
  if num_nonnulls(target_note_id, target_message_id, target_sticker_id) = 0 and not exists (
    select 1 from public.archive_members mine join public.archive_members theirs using(archive_id)
      where mine.user_id = caller and theirs.user_id = reported_user
  ) then raise insufficient_privilege using message = 'Choose a note or a member of your archive'; end if;
  if captured = '{}'::jsonb then
    select jsonb_build_object('profile', jsonb_build_object('avatar_path',
      p.user_id::text || '/' || p.avatar_object::text, 'nickname', p.nickname))
      into captured from public.profiles p where p.user_id = reported_user;
    captured := coalesce(captured, '{}'::jsonb);
  end if;
  if reported_user = caller then raise check_violation using message = 'You cannot report your own content'; end if;
  select r.id into report_id from private.safety_reports r where r.reporter_id = caller
    and r.note_id is not distinct from target_note_id and r.target_user_id is not distinct from reported_user
    and r.comment_id is not distinct from target_comment_id
    and r.message_id is not distinct from target_message_id
    and r.sticker_id is not distinct from target_sticker_id
    and r.reason = reason_code and r.status = 'pending'
    order by r.created_at limit 1;
  if report_id is not null then return report_id; end if;
  if (select count(*) from private.safety_reports where reporter_id = caller and created_at > now() - interval '1 hour') >= 10 then
    raise check_violation using message = 'Too many reports. Contact support for urgent concerns';
  end if;
  insert into private.safety_reports(reporter_id,target_user_id,note_id,comment_id,message_id,sticker_id,reason,details,snapshot)
    values(caller,reported_user,target_note_id,target_comment_id,target_message_id,target_sticker_id,reason_code,coalesce(report_details,''),captured)
    returning id into report_id;
  return report_id;
end;
$report_safety$;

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
  values (target_archive_id, target_note_id, array[(select auth.uid())], snapshot_title, snapshot_content,
    case when private.archive_has_plus(target_archive_id) then snapshot_label end)
  returning * into checkpoint;
  return checkpoint;
end;
$checkpoint$;
