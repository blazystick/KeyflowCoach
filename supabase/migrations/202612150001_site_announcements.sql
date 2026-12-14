-- Keyflow Coach: site-wide announcements
create table if not exists public.site_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 70),
  message text not null check (char_length(message) between 1 and 500),
  type text not null default 'info' check (type in ('info','update','success','warning')),
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  created_by uuid references auth.users(id) on delete set null
);
alter table public.site_announcements enable row level security;
revoke all on public.site_announcements from anon, authenticated;
grant all on public.site_announcements to service_role;
create index if not exists site_announcements_created_at_idx on public.site_announcements (created_at desc);
