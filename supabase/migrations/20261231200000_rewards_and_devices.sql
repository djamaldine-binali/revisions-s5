-- The admin signs in with an account whose app_metadata says { "role": "admin" }. Only the server can
-- write app_metadata, so an account created by someone else has no access to anything here.
create function public.is_admin() returns boolean
language sql stable
set search_path = ''
as $$ select coalesce((select auth.jwt()) -> 'app_metadata' ->> 'role' = 'admin', false) $$;

create table public.messages (
  id text primary key default gen_random_uuid()::text,
  kind text not null check (kind in ('star', 'text')),
  title text not null check (char_length(title) between 1 and 80),
  body text not null default '' check (char_length(body) <= 300),
  sent_at timestamptz not null default now(),
  seen_at timestamptz
);

-- Opened by the gift stars, counted since the first one. Without a name, a reward stays a surprise.
create table public.rewards (
  stars integer primary key check (stars between 1 and 500),
  name text check (char_length(name) between 1 and 80),
  photo text check (char_length(photo) <= 300)
);

-- A ticket is used once. The name is copied: the reward may be changed later.
create table public.ticket_uses (
  stars integer primary key,
  reward text not null,
  used_at timestamptz not null default now(),
  given_at timestamptz
);

-- A device is only known by the hash of its token. It gets nothing until it is approved, and its
-- progress is only kept while its owner shares it.
create table public.devices (
  token_hash text primary key,
  label text not null check (char_length(label) <= 60),
  approved boolean not null default false,
  shares boolean not null default false,
  progress jsonb,
  progress_at timestamptz,
  created_at timestamptz not null default now(),
  check (shares or progress is null)
);

-- The admin's phones, told when a ticket is used.
create table public.alerts (
  endpoint text primary key check (endpoint like 'https://%' and char_length(endpoint) <= 1000),
  p256dh text not null check (char_length(p256dh) <= 200),
  auth text not null check (char_length(auth) <= 100)
);

insert into public.messages (id, kind, title, body, sent_at)
values ('2026-12-31', 'star', 'Bonnes révisions !', 'Pour ta reprise.', '2026-12-31 16:15+01');
insert into public.rewards (stars, name, photo)
values (1, 'Une tarte pistache framboise', 'rewards/tarte.webp'), (5, null, null);

do $$
declare
  name text;
begin
  foreach name in array array['messages', 'rewards', 'ticket_uses', 'devices', 'alerts'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to authenticated, service_role', name);
    execute format(
      'create policy "admin only" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      name
    );
  end loop;
end $$;

-- Photos of the rewards, under random names: only the address given with a reached reward leads to one.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rewards', 'rewards', true, 2097152, array['image/png', 'image/jpeg']);

create policy "admin adds reward photos" on storage.objects
for insert to authenticated
with check (bucket_id = 'rewards' and (select public.is_admin()));
