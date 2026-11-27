-- Everything applied to the live Supabase project after 001_init.sql, in order.
-- Use 001 then 002 to rebuild the database in a new project (staging, a second region, ...).

-- reviews log, card order, motion default
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  card_id uuid not null references public.cards on delete cascade,
  result text not null check (result in ('again','good','easy')),
  reviewed_at timestamptz not null default now()
);
create index on public.reviews (user_id, reviewed_at);
create index on public.reviews (card_id);
alter table public.reviews enable row level security;
create policy own_reviews on public.reviews for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter table public.cards add column position int not null default 0;
create index on public.cards (topic_id, position);
alter table public.user_settings alter column reduce_motion set default false;

-- videos (rendered by the worker) and audio storage
create table public.videos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles on delete cascade,
  topic_id uuid references public.topics on delete set null,
  job_id text,
  status text not null default 'queued' check (status in ('queued','processing','ready','failed')),
  url text, error text,
  script jsonb, source jsonb, video_path text, duration_seconds real,
  created_at timestamptz default now()
);
create index on public.videos (user_id);
create index on public.videos (topic_id);
create index videos_status_created_idx on public.videos (status, created_at);
alter table public.videos enable row level security;

insert into storage.buckets (id, name, public) values ('audio', 'audio', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('videos', 'videos', false) on conflict (id) do nothing;
create policy "users manage own audio" on storage.objects for all to authenticated
  using (bucket_id = 'audio' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'audio' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "users read own videos" on storage.objects for select to authenticated
  using (bucket_id = 'videos' and (storage.foldername(name))[1] = (select auth.uid())::text);
update storage.buckets set file_size_limit = 26214400 where id = 'uploads';
update storage.buckets set file_size_limit = 10485760 where id = 'audio';

-- production security: the browser cannot edit plan, trial, usage or create videos
drop policy if exists own_profile on public.profiles;
create policy profile_select on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profile_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, update, delete on public.profiles from authenticated, anon;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists own_usage on public.usage;
create policy usage_select on public.usage for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.usage from authenticated, anon;

create policy videos_select on public.videos for select to authenticated using (user_id = (select auth.uid()));
create policy videos_delete on public.videos for delete to authenticated using (user_id = (select auth.uid()));
revoke insert, update on public.videos from authenticated, anon;

create or replace function public.start_trial() returns void
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set trial_ends_at = now() + interval '7 days'
   where id = auth.uid() and plan = 'free' and trial_ends_at is null;
end $$;

create or replace function public.increment_upload_usage() returns void
language sql security definer set search_path = public as $$
  insert into public.usage (user_id, month, uploads_used)
  values (auth.uid(), date_trunc('month', now())::date, 1)
  on conflict (user_id, month) do update set uploads_used = public.usage.uploads_used + 1;
$$;

create or replace function public.queue_video(p_topic uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid(); v_plan text; n int; ttl text; src jsonb; vid uuid;
begin
  if uid is null then raise exception 'not_signed_in'; end if;
  select plan into v_plan from public.profiles where id = uid;
  if v_plan is distinct from 'pro' then raise exception 'pro_required'; end if;
  select count(*) into n from public.videos where user_id = uid and created_at >= date_trunc('month', now());
  if n >= 20 then raise exception 'monthly_limit'; end if;
  select title into ttl from public.topics where id = p_topic and user_id = uid;
  if ttl is null then raise exception 'topic_not_found'; end if;
  select jsonb_build_object('title', ttl, 'cards', coalesce(jsonb_agg(jsonb_build_object('front', left(c.front, 300), 'back', left(c.back, 300)) order by c.position), '[]'::jsonb))
    into src from (select front, back, position from public.cards where topic_id = p_topic order by position limit 40) c;
  insert into public.videos (user_id, topic_id, source, status) values (uid, p_topic, src, 'queued') returning id into vid;
  return vid;
end $$;

revoke all on function public.start_trial() from public, anon;
revoke all on function public.increment_upload_usage() from public, anon;
revoke all on function public.queue_video(uuid) from public, anon;
grant execute on function public.start_trial() to authenticated;
grant execute on function public.increment_upload_usage() to authenticated;
grant execute on function public.queue_video(uuid) to authenticated;

-- speed: indexes and one-call data functions
create index if not exists card_progress_user_due_idx on public.card_progress (user_id, next_review_at);
create index if not exists card_progress_user_interval_idx on public.card_progress (user_id, interval_days);
create index if not exists topics_user_position_idx on public.topics (user_id, position);

create or replace function public.get_library() returns jsonb
language sql stable set search_path = public as $$
  select jsonb_build_object(
    'topics', coalesce((
      select jsonb_agg(jsonb_build_object('id', t.id, 'title', t.title, 'count', s.total, 'seen', s.seen, 'mastered', s.mastered) order by t.position, t.title)
      from public.topics t
      cross join lateral (
        select count(*)::int as total, count(cp.card_id)::int as seen,
               (count(*) filter (where cp.interval_days >= 7))::int as mastered
        from public.cards c
        left join public.card_progress cp on cp.card_id = c.id and cp.user_id = (select auth.uid())
        where c.topic_id = t.id) s
      where t.user_id = (select auth.uid())), '[]'::jsonb),
    'days', coalesce((
      select jsonb_agg(jsonb_build_object('d', x.d, 'n', x.n))
      from (select (reviewed_at at time zone 'utc')::date as d, count(*)::int as n
            from public.reviews
            where user_id = (select auth.uid()) and reviewed_at > now() - interval '60 days'
            group by 1) x), '[]'::jsonb),
    'mastered', (select count(*)::int from public.card_progress where user_id = (select auth.uid()) and interval_days >= 7),
    'due', (select count(*)::int from public.card_progress where user_id = (select auth.uid()) and next_review_at <= now()),
    'uploads_used', coalesce((select uploads_used from public.usage where user_id = (select auth.uid()) and month = date_trunc('month', now())::date), 0),
    'settings', (select to_jsonb(s) from (select daily_goal, quiet_mode, reduce_motion, break_after_minutes, reminder_time from public.user_settings where user_id = (select auth.uid())) s),
    'profile', (select to_jsonb(p) from (select display_name, plan, trial_ends_at from public.profiles where id = (select auth.uid())) p)
  )
$$;

create or replace function public.get_deck(p_topic uuid) returns jsonb
language sql stable set search_path = public as $$
  select case when t.id is null then null else jsonb_build_object(
    'topic', jsonb_build_object('id', t.id, 'title', t.title),
    'cards', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'type', c.type, 'front', c.front, 'back', c.back, 'options', c.options, 'explanation', c.explanation) order by c.position, c.id)
                       from public.cards c where c.topic_id = t.id), '[]'::jsonb),
    'settings', (select to_jsonb(s) from (select quiet_mode, reduce_motion from public.user_settings where user_id = (select auth.uid())) s),
    'video_path', (select v.video_path from public.videos v where v.topic_id = t.id and v.status = 'ready' and v.video_path is not null order by v.created_at desc limit 1)
  ) end
  from (select 1) d
  left join public.topics t on t.id = p_topic and t.user_id = (select auth.uid());
$$;

create or replace function public.complete_onboarding(
  p_heard text, p_level text, p_subjects text[], p_goal text,
  p_daily int, p_days int[], p_time time, p_quiet boolean
) returns void language plpgsql set search_path = public as $$
begin
  insert into public.onboarding_answers (user_id, heard_from, study_level, subjects, main_goal)
  values (auth.uid(), p_heard, p_level, p_subjects, p_goal)
  on conflict (user_id) do update set heard_from = excluded.heard_from, study_level = excluded.study_level,
    subjects = excluded.subjects, main_goal = excluded.main_goal;
  update public.user_settings
     set daily_goal = greatest(5, least(100, p_daily)), study_days = p_days, reminder_time = p_time, quiet_mode = p_quiet
   where user_id = auth.uid();
end $$;

revoke all on function public.get_library() from public, anon;
revoke all on function public.get_deck(uuid) from public, anon;
revoke all on function public.complete_onboarding(text, text, text[], text, int, int[], time, boolean) from public, anon;
grant execute on function public.get_library() to authenticated;
grant execute on function public.get_deck(uuid) to authenticated;
grant execute on function public.complete_onboarding(text, text, text[], text, int, int[], time, boolean) to authenticated;

drop index if exists public.cards_topic_id_idx;
