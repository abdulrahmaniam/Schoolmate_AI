create table public.app_admins (
  user_id uuid not null references auth.users(id) on delete cascade,
  school_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, school_slug)
);

create table public.published_sections (
  school_slug text not null,
  section_key text not null check (section_key in (
    'schoolInfo', 'academicInfo', 'departments', 'teachers', 'timetable',
    'rules', 'achievements', 'events', 'contact', 'faqs'
  )),
  content jsonb not null,
  version integer not null default 1 check (version > 0),
  updated_at timestamptz not null default now(),
  primary key (school_slug, section_key)
);

create table public.draft_sections (
  school_slug text not null,
  section_key text not null check (section_key in (
    'schoolInfo', 'academicInfo', 'departments', 'teachers', 'timetable',
    'rules', 'achievements', 'events', 'contact', 'faqs'
  )),
  content jsonb not null,
  version integer not null default 1 check (version > 0),
  updated_at timestamptz not null default now(),
  primary key (school_slug, section_key)
);

create table public.ai_request_limits (
  identifier_hash text not null,
  window_started_at timestamptz not null,
  request_count integer not null default 1 check (request_count > 0),
  primary key (identifier_hash, window_started_at)
);

alter table public.app_admins enable row level security;
alter table public.published_sections enable row level security;
alter table public.draft_sections enable row level security;
alter table public.ai_request_limits enable row level security;

revoke all on table public.app_admins from anon, authenticated;
revoke all on table public.published_sections from anon, authenticated;
revoke all on table public.draft_sections from anon, authenticated;
revoke all on table public.ai_request_limits from anon, authenticated;

grant select on table public.app_admins to authenticated;
grant select on table public.published_sections to anon, authenticated;
grant select, insert, update, delete on table public.draft_sections to authenticated;
grant select, insert, update on table public.published_sections to authenticated;

create policy "Users can check their own admin access"
on public.app_admins for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Anyone can read published school content"
on public.published_sections for select
to anon, authenticated
using (true);

create policy "School admins can insert published content"
on public.published_sections for insert
to authenticated
with check (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = published_sections.school_slug
  )
);

create policy "School admins can update published content"
on public.published_sections for update
to authenticated
using (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = published_sections.school_slug
  )
)
with check (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = published_sections.school_slug
  )
);

create policy "School admins can read drafts"
on public.draft_sections for select
to authenticated
using (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = draft_sections.school_slug
  )
);

create policy "School admins can insert drafts"
on public.draft_sections for insert
to authenticated
with check (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = draft_sections.school_slug
  )
);

create policy "School admins can update drafts"
on public.draft_sections for update
to authenticated
using (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = draft_sections.school_slug
  )
)
with check (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = draft_sections.school_slug
  )
);

create policy "School admins can delete drafts"
on public.draft_sections for delete
to authenticated
using (
  exists (
    select 1 from public.app_admins
    where app_admins.user_id = (select auth.uid())
      and app_admins.school_slug = draft_sections.school_slug
  )
);

create or replace function public.publish_school_content(target_school_slug text)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
begin
  if not exists (
    select 1 from public.app_admins
    where user_id = (select auth.uid())
      and school_slug = target_school_slug
  ) then
    raise insufficient_privilege using message = 'Admin access required';
  end if;

  insert into public.published_sections (
    school_slug, section_key, content, version, updated_at
  )
  select school_slug, section_key, content, version + 1, now()
  from public.draft_sections
  where school_slug = target_school_slug
  on conflict (school_slug, section_key)
  do update set
    content = excluded.content,
    version = excluded.version,
    updated_at = excluded.updated_at;
end;
$$;

revoke all on function public.publish_school_content(text) from public, anon;
grant execute on function public.publish_school_content(text) to authenticated;

create or replace function public.consume_ai_rate_limit(
  identifier_hash text,
  maximum_requests integer default 30
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_window timestamptz := date_trunc('hour', now());
  updated_count integer;
begin
  insert into public.ai_request_limits (
    identifier_hash, window_started_at, request_count
  ) values (
    identifier_hash, current_window, 1
  )
  on conflict (identifier_hash, window_started_at)
  do update set request_count = ai_request_limits.request_count + 1
  returning request_count into updated_count;

  delete from public.ai_request_limits
  where window_started_at < now() - interval '2 days';

  return updated_count <= greatest(1, least(maximum_requests, 100));
end;
$$;

revoke all on function public.consume_ai_rate_limit(text, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_rate_limit(text, integer) to service_role;
