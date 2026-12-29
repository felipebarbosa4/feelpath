-- DEVELOPMENT DESIGN DRAFT ONLY. Not applied or tested. Generate a real migration after provisioning.
begin;
create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  emotion_path text[] not null default '{}'::text[] check (cardinality(emotion_path) <= 3),
  uncertain boolean not null default false,
  intensity smallint check (intensity between 1 and 5),
  identification_confidence smallint check (identification_confidence between 1 and 5),
  body_clue text check (char_length(body_clue) <= 200),
  note text check (char_length(note) <= 4000),
  taxonomy_version text not null check (char_length(taxonomy_version) between 1 and 40)
);
create index journal_entries_owner_time_idx on public.journal_entries(user_id, occurred_at desc);
alter table public.journal_entries enable row level security;
revoke all on table public.journal_entries from public, anon, authenticated;
grant select, insert, update, delete on table public.journal_entries to authenticated;
create policy journal_select on public.journal_entries for select to authenticated using ((select auth.uid()) = user_id);
create policy journal_insert on public.journal_entries for insert to authenticated with check ((select auth.uid()) = user_id);
create policy journal_update on public.journal_entries for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy journal_delete on public.journal_entries for delete to authenticated using ((select auth.uid()) = user_id);
commit;
-- Test requirements with two real synthetic auth accounts and unauthenticated client:
-- owner CRUD allowed; cross-owner SELECT/UPDATE/DELETE returns no rows; spoofed INSERT and owner reassignment denied;
-- no anonymous access; account deletion cascades; export only own rows.
-- No grants to anonymous visitors. Disable anonymous Supabase Auth sign-ins before enabling cloud features.
