-- Enums
create type commitment_category as enum ('jobs', 'fitness', 'language', 'other');
create type commitment_status as enum ('active', 'completed', 'abandoned');
create type reaction_type as enum ('fire', 'clap', 'keep_going', 'proud_of_you');
create type invite_status as enum ('pending', 'accepted', 'expired');
create type notification_type as enum (
  'witness_invite', 'witness_accepted', 'new_update',
  'new_reaction', 'commitment_completed', 'streak_milestone'
);

-- Profiles
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null,
  avatar_url text,
  created_at timestamptz default now() not null
);

alter table profiles enable row level security;

create policy "Users can view any profile"
  on profiles for select using (true);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, username)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'username', 'user_' || substr(new.id::text, 1, 8))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Commitments
create table commitments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  category commitment_category not null default 'other',
  duration_days integer not null check (duration_days >= 3 and duration_days <= 14),
  start_date date not null default current_date,
  end_date date not null,
  status commitment_status not null default 'active',
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  created_at timestamptz default now() not null
);

alter table commitments enable row level security;

create policy "Users can view own commitments"
  on commitments for select using (
    auth.uid() = user_id
    or exists (
      select 1 from witnesses w where w.commitment_id = id and w.witness_user_id = auth.uid()
    )
  );

create policy "Users can create own commitments"
  on commitments for insert with check (auth.uid() = user_id);

create policy "Users can update own commitments"
  on commitments for update using (auth.uid() = user_id);

-- Commitment Updates
create table commitment_updates (
  id uuid primary key default gen_random_uuid(),
  commitment_id uuid not null references commitments(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  content text not null check (char_length(content) <= 500),
  day_number integer not null,
  created_at timestamptz default now() not null,
  unique (commitment_id, day_number)
);

alter table commitment_updates enable row level security;

create policy "Users can view updates for accessible commitments"
  on commitment_updates for select using (
    auth.uid() = user_id
    or exists (
      select 1 from witnesses w where w.commitment_id = commitment_id and w.witness_user_id = auth.uid()
    )
  );

create policy "Users can create own updates"
  on commitment_updates for insert with check (auth.uid() = user_id);

-- Witnesses
create table witnesses (
  id uuid primary key default gen_random_uuid(),
  commitment_id uuid unique not null references commitments(id) on delete cascade,
  witness_user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz default now() not null
);

alter table witnesses enable row level security;

create policy "Users can view witnesses for accessible commitments"
  on witnesses for select using (
    witness_user_id = auth.uid()
    or exists (
      select 1 from commitments c where c.id = commitment_id and c.user_id = auth.uid()
    )
  );

create policy "Commitment owners can create witnesses"
  on witnesses for insert with check (
    exists (
      select 1 from commitments c where c.id = commitment_id and c.user_id = auth.uid()
    )
  );

-- Reactions
create table reactions (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references commitment_updates(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  reaction reaction_type not null,
  created_at timestamptz default now() not null,
  unique (update_id, user_id, reaction)
);

alter table reactions enable row level security;

create policy "Users can view reactions for accessible updates"
  on reactions for select using (
    exists (
      select 1 from commitment_updates cu
      where cu.id = update_id
      and (
        cu.user_id = auth.uid()
        or exists (
          select 1 from witnesses w where w.commitment_id = cu.commitment_id and w.witness_user_id = auth.uid()
        )
      )
    )
  );

create policy "Witnesses can create reactions"
  on reactions for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from commitment_updates cu
      join witnesses w on w.commitment_id = cu.commitment_id
      where cu.id = update_id and w.witness_user_id = auth.uid()
    )
  );

create policy "Users can delete own reactions"
  on reactions for delete using (auth.uid() = user_id);

-- Witness Invites
create table witness_invites (
  id uuid primary key default gen_random_uuid(),
  commitment_id uuid not null references commitments(id) on delete cascade,
  inviter_id uuid not null references profiles(id) on delete cascade,
  invitee_id uuid references profiles(id) on delete cascade,
  invite_code text unique not null,
  status invite_status not null default 'pending',
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz default now() not null
);

alter table witness_invites enable row level security;

create policy "Users can view own invites"
  on witness_invites for select using (
    auth.uid() = inviter_id or auth.uid() = invitee_id
  );

create policy "Anyone can view invite by code"
  on witness_invites for select using (true);

create policy "Users can create invites for own commitments"
  on witness_invites for insert with check (
    auth.uid() = inviter_id
    and exists (
      select 1 from commitments c where c.id = commitment_id and c.user_id = auth.uid()
    )
  );

create policy "Invitees can update invite status"
  on witness_invites for update using (
    auth.uid() = invitee_id or auth.uid() = inviter_id
  );

-- Notifications
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type notification_type not null,
  title text not null,
  body text not null default '',
  data jsonb not null default '{}',
  read boolean not null default false,
  created_at timestamptz default now() not null
);

alter table notifications enable row level security;

create policy "Users can view own notifications"
  on notifications for select using (auth.uid() = user_id);

create policy "Users can update own notifications"
  on notifications for update using (auth.uid() = user_id);

-- System can insert notifications (via service role or triggers)
create policy "System can create notifications"
  on notifications for insert with check (true);

-- Indexes
create index idx_commitments_user_id on commitments(user_id);
create index idx_commitments_status on commitments(status);
create index idx_commitment_updates_commitment_id on commitment_updates(commitment_id);
create index idx_witnesses_witness_user_id on witnesses(witness_user_id);
create index idx_reactions_update_id on reactions(update_id);
create index idx_notifications_user_id_read on notifications(user_id, read);
create index idx_witness_invites_code on witness_invites(invite_code);

-- Storage bucket for avatars
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict do nothing;

create policy "Anyone can view avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Authenticated users can upload avatars"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

create policy "Users can update own avatar"
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete own avatar"
  on storage.objects for delete
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- Enable realtime for notifications
alter publication supabase_realtime add table notifications;
