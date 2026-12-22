-- Run once in Supabase: SQL Editor > New query > paste > Run
create table public.subscribers (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- No public access: only the server (secret key) can add rows
alter table public.subscribers enable row level security;
grant insert on public.subscribers to service_role;
