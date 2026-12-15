                                                                                
create table if not exists public.site_releases (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  version text not null default '1.0.0',
  title text not null,
  description text not null,
  category text not null default 'feature',
  detected boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.site_releases enable row level security;
drop policy if exists "Public can read release notes" on public.site_releases;
create policy "Public can read release notes" on public.site_releases
  for select to anon, authenticated using (true);

insert into public.site_releases (slug,version,title,description,category,detected,sort_order)
values
('wasd-training','1.0.0','WASD Training','A dedicated keyboard movement trainer with live key feedback, session tracking and performance history.','feature',true,10),
('reflex-test','1.0.0','Reflex Test','A reaction-time challenge with timing results and personal performance tracking.','feature',true,20),
('3d-aim-trainer','1.0.0','3D Aim Trainer','A 3D aim practice range with moving targets, configurable sensitivity and hit statistics.','feature',true,30),
('lineup-library','1.0.0','Lineup Library','A searchable Valorant lineup library with map and agent-based browsing.','feature',true,40),
('match-analyzer','1.0.0','Match Analyzer','A match review workspace for analyzing gameplay recordings and extracting coaching insights.','feature',true,50),
('smart-coach','1.0.0','Smart Coach','A coaching area that turns training performance into practical improvement suggestions.','feature',true,60),
('xp-level-system','1.0.0','XP & Level System','An account progression system with earned XP, levels and administrator controls.','system',true,70),
('christmas-theme','1.0.0','Christmas Theme','A seasonal Christmas theme with falling snow, festive navigation details and interactive snow effects.','theme',true,80),
('theme-customization','1.0.0','Theme Customization','Multiple visual themes with a saved default theme preference for the next visit.','theme',true,90)
on conflict (slug) do nothing;

create table if not exists public.site_announcement_guard (
  id integer primary key check (id = 1)
);
insert into public.site_announcement_guard(id) values (1) on conflict do nothing;

                                                                         
delete from public.site_announcements
where (expires_at is null or expires_at > now())
  and id not in (
    select id from public.site_announcements
    where expires_at is null or expires_at > now()
    order by created_at desc
    limit 1
  );

create or replace function public.create_site_announcement(
  p_title text,
  p_message text,
  p_type text,
  p_expires_at timestamptz,
  p_created_by uuid
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_id uuid;
  created_id uuid;
begin
  perform 1 from public.site_announcement_guard where id = 1 for update;
  select id into existing_id
  from public.site_announcements
  where expires_at is null or expires_at > now()
  order by created_at desc
  limit 1;
  if existing_id is not null then
    raise exception 'ACTIVE_ANNOUNCEMENT_EXISTS';
  end if;
  insert into public.site_announcements(title,message,type,expires_at,created_by)
  values(p_title,p_message,p_type,p_expires_at,p_created_by)
  returning id into created_id;
  return created_id;
end;
$$;

revoke all on function public.create_site_announcement(text,text,text,timestamptz,uuid) from public, anon, authenticated;
grant execute on function public.create_site_announcement(text,text,text,timestamptz,uuid) to service_role;
