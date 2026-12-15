                                                                
alter table public.profiles
  add column if not exists ban_reason text,
  add column if not exists ban_expires_at timestamptz,
  add column if not exists ban_permanent boolean not null default false;
