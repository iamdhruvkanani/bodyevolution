-- BODY EVOLUTION: the tables. Optional: the website makes these by itself the first time.
-- To make them by hand: Supabase, SQL Editor, New query, paste all of this, Run.
-- Safe to run more than once. Nothing is deleted.

begin;

-- Every record: bookings, clients, orders, messages, website changes, accounts, settings.
-- "kind" says what it is. Client details are locked with DATA_KEY before they get here.
create table if not exists public.be_records (
  kind       text        not null,
  id         text        not null,
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (kind, id)
);

-- Photos added in the admin
create table if not exists public.be_files (
  id   text  primary key,
  data bytea not null
);

-- Close both tables to outsiders. No rules are added on purpose: only the website's own connection gets in.
alter table public.be_records enable row level security;
alter table public.be_files   enable row level security;
revoke all on public.be_records, public.be_files from anon, authenticated;

commit;

-- Check: two rows, both with closed = true and outsiders_can_read = false
select c.relname as table_name,
       c.relrowsecurity as closed,
       has_table_privilege('anon', c.oid, 'select') as outsiders_can_read
from pg_class c
where c.oid in ('public.be_records'::regclass, 'public.be_files'::regclass)
order by 1;
