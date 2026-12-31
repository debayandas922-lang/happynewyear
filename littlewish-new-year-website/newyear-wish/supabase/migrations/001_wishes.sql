create extension if not exists pgcrypto;
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  share_token text unique not null,
  sender_name text not null check (char_length(sender_name) between 1 and 60),
  recipient_name text not null check (char_length(recipient_name) between 1 and 60),
  intro text not null default '', personal_message text not null default '', ps_message text not null default '',
  promise_1 text not null, promise_2 text not null, promise_3 text not null,
  final_message text not null default '', celebration_year int not null, created_at timestamptz not null default now()
);
create table if not exists public.wish_photos (
  id uuid primary key default gen_random_uuid(), wish_id uuid not null references public.wishes(id) on delete cascade,
  storage_path text not null, display_order int not null default 0, created_at timestamptz not null default now()
);
alter table public.wishes enable row level security;
alter table public.wish_photos enable row level security;
-- All reads/writes use server-side service-role access; no public table policies are created.
insert into storage.buckets (id, name, public) values ('wish-photos', 'wish-photos', false) on conflict (id) do nothing;
