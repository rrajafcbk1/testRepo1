-- Run once in Supabase: SQL Editor > New query > paste > Run
create table public.subscribers (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- No public access: only the server (secret key) can add rows
alter table public.subscribers enable row level security;
grant insert on public.subscribers to service_role;

-- Editable website content (one row). Server access only.
create table if not exists public.site_content (
  id int primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
grant select, insert, update on public.site_content to service_role;
