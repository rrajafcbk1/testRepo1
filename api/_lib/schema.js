// Create the tables the site needs if the Supabase project is still empty.
// Uses POSTGRES_URL (decrypted at runtime from the Vercel Supabase integration).
const { Client } = require('pg');

const STATEMENTS = [
  `create table if not exists public.subscribers (
    id bigint generated always as identity primary key,
    email text not null unique,
    created_at timestamptz not null default now()
  )`,
  'alter table public.subscribers enable row level security',
  'grant insert on public.subscribers to service_role',
  `create table if not exists public.site_content (
    id int primary key check (id = 1),
    data jsonb not null,
    updated_at timestamptz not null default now()
  )`,
  'alter table public.site_content enable row level security',
  'grant select, insert, update on public.site_content to service_role'
];

async function run() {
  const connectionString = String(
    process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || ''
  ).trim().replace(/^["']|["']$/g, '');
  if (!connectionString) throw new Error('POSTGRES_URL is missing. Connect Supabase to this Vercel project.');
  // pg treats sslmode=require as verify-full and rejects Supabase's cert chain;
  // remove it and configure TLS explicitly.
  const u = new URL(connectionString);
  u.searchParams.delete('sslmode');
  u.searchParams.delete('uselibpqcompat');
  const client = new Client({ connectionString: u.toString(), ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000 });
  await client.connect();
  try {
    for (const sql of STATEMENTS) await client.query(sql);
  } finally {
    await client.end();
  }
}

let pending;
module.exports = function ensureSchema() {
  if (!pending) pending = run().catch(err => { pending = undefined; throw err; });
  return pending;
};
