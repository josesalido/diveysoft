create table if not exists public.default_positions (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  position_key text not null,
  name text not null,
  description text not null default '',
  assigned_people_count integer not null default 0 check (assigned_people_count >= 0),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, position_key)
);

create table if not exists public.positions (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  name text not null,
  description text not null default '',
  assigned_people_count integer not null default 0 check (assigned_people_count >= 0),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists positions_center_name_unique
  on public.positions (center_id, lower(name));

create index if not exists positions_center_id_idx on public.positions (center_id);
create index if not exists positions_center_active_idx on public.positions (center_id, active);
create index if not exists default_positions_locale_idx on public.default_positions (locale);

drop trigger if exists positions_set_updated_at on public.positions;
create trigger positions_set_updated_at
before update on public.positions
for each row execute function public.set_updated_at();

alter table public.default_positions enable row level security;
alter table public.positions enable row level security;

grant select, insert, update, delete on public.default_positions to service_role;
grant select, insert, update, delete on public.positions to service_role;

insert into public.default_positions (
  locale,
  position_key,
  name,
  description,
  assigned_people_count,
  sort_order,
  active
) values
  ('es', 'instructor', 'Instructor', 'Imparte cursos, bautizos y actividades formativas.', 4, 10, true),
  ('es', 'divemaster', 'Divemaster', 'Guía inmersiones y apoya la operativa en salidas.', 3, 20, true),
  ('es', 'captain', 'Patrón', 'Gobierna la embarcación y coordina seguridad a bordo.', 2, 30, true),
  ('es', 'reception', 'Recepción', 'Atiende clientes, reservas y comunicación diaria.', 2, 40, true),
  ('es', 'assistant', 'Auxiliar', 'Apoya tareas de preparación, logística y material.', 1, 50, false),
  ('en', 'instructor', 'Instructor', 'Teaches courses, try dives and training activities.', 4, 10, true),
  ('en', 'divemaster', 'Divemaster', 'Guides dives and supports trip operations.', 3, 20, true),
  ('en', 'captain', 'Skipper', 'Operates the boat and coordinates onboard safety.', 2, 30, true),
  ('en', 'reception', 'Reception', 'Handles customers, bookings and daily communication.', 2, 40, true),
  ('en', 'assistant', 'Assistant', 'Supports preparation, logistics and equipment tasks.', 1, 50, false)
on conflict (locale, position_key) do update set
  name = excluded.name,
  description = excluded.description,
  assigned_people_count = excluded.assigned_people_count,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.positions (
  center_id,
  name,
  description,
  assigned_people_count,
  sort_order,
  active
)
select
  '00000000-0000-4000-8000-000000000001'::uuid,
  name,
  description,
  assigned_people_count,
  sort_order,
  active
from public.default_positions
where locale = 'es'
on conflict do nothing;

create or replace function public.create_center_with_default_roles(
  p_name text,
  p_locale text default 'es'
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_center_id uuid;
  v_locale text := coalesce(nullif(trim(p_locale), ''), 'es');
  v_roles_locale text;
  v_positions_locale text;
begin
  select case
    when exists (select 1 from public.default_roles where locale = v_locale) then v_locale
    else 'es'
  end into v_roles_locale;

  select case
    when exists (select 1 from public.default_positions where locale = v_locale) then v_locale
    else 'es'
  end into v_positions_locale;

  insert into public.centers (name, locale)
  values (p_name, v_locale)
  returning id into v_center_id;

  insert into public.roles (center_id, name, color_id, sort_order, active)
  select v_center_id, name, color_id, sort_order, active
  from public.default_roles
  where locale = v_roles_locale
  order by sort_order;

  insert into public.positions (
    center_id,
    name,
    description,
    assigned_people_count,
    sort_order,
    active
  )
  select
    v_center_id,
    name,
    description,
    assigned_people_count,
    sort_order,
    active
  from public.default_positions
  where locale = v_positions_locale
  order by sort_order;

  return v_center_id;
end;
$$;
