create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  plan text not null default 'free' check (plan in ('free','newbie','rookie','master','pro')),
  trial_ends_at timestamptz,
  stripe_customer_id text,
  created_at timestamptz default now()
);
create table onboarding_answers (
  user_id uuid primary key references profiles on delete cascade,
  heard_from text, study_level text, subjects text[], main_goal text
);
create table user_settings (
  user_id uuid primary key references profiles on delete cascade,
  daily_goal int default 20, study_days int[] default '{1,2,3,4,5}',
  reminder_time time default '19:30', quiet_mode boolean default true,
  break_after_minutes int default 20, theme text default 'system',
  text_size text default 'medium', reduce_motion boolean default true
);
create table uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  kind text not null, file_path text, file_hash text,
  status text not null default 'queued' check (status in ('queued','processing','ready','failed')),
  error text, created_at timestamptz default now()
);
create table topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles on delete cascade,
  upload_id uuid references uploads on delete cascade,
  title text not null, position int default 0
);
create table cards (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references topics on delete cascade,
  type text not null check (type in ('flashcard','term','quiz','summary','audio')),
  front text not null, back text, options jsonb, explanation text,
  source_ref text, flagged boolean default false
);
create table card_progress (
  user_id uuid not null references profiles on delete cascade,
  card_id uuid not null references cards on delete cascade,
  ease real default 2.5, interval_days int default 0,
  next_review_at timestamptz default now(), last_result text,
  primary key (user_id, card_id)
);
create table usage (
  user_id uuid not null references profiles on delete cascade,
  month date not null, uploads_used int default 0,
  primary key (user_id, month)
);

-- Row-level security: every user sees only their own rows
alter table profiles enable row level security;
alter table onboarding_answers enable row level security;
alter table user_settings enable row level security;
alter table uploads enable row level security;
alter table topics enable row level security;
alter table cards enable row level security;
alter table card_progress enable row level security;
alter table usage enable row level security;

create policy own_profile on profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy own_onboarding on onboarding_answers for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_settings on user_settings for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_uploads on uploads for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_topics on topics for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_progress on card_progress for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_usage on usage for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy own_cards on cards for all
  using (exists (select 1 from topics t where t.id = cards.topic_id and t.user_id = (select auth.uid())))
  with check (exists (select 1 from topics t where t.id = cards.topic_id and t.user_id = (select auth.uid())));

-- Create profile and settings rows on sign-up
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name) values (new.id, new.raw_user_meta_data->>'name');
  insert into user_settings (user_id) values (new.id);
  return new;
end $$;
revoke execute on function handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

create index on uploads (user_id);
create index on topics (user_id);
create index on topics (upload_id);
create index on cards (topic_id);
create index on card_progress (card_id);

-- Private storage bucket for uploads; each user can only touch their own folder
insert into storage.buckets (id, name, public) values ('uploads', 'uploads', false) on conflict (id) do nothing;
create policy "users manage own upload files" on storage.objects for all to authenticated
  using (bucket_id = 'uploads' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'uploads' and (storage.foldername(name))[1] = (select auth.uid())::text);
