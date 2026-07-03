create table if not exists public.boat_engine_hour_readings (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  boat_id uuid not null,
  read_at date not null default current_date,
  hours numeric(10,1) not null check (hours >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint boat_engine_hour_readings_boat_center_fk
    foreign key (boat_id, center_id)
    references public.boats(id, center_id)
    on delete cascade
);

create index if not exists boat_engine_hour_readings_center_boat_idx
  on public.boat_engine_hour_readings (center_id, boat_id);
create index if not exists boat_engine_hour_readings_read_at_idx
  on public.boat_engine_hour_readings (center_id, boat_id, read_at desc);

insert into public.boat_engine_hour_readings (
  center_id,
  boat_id,
  read_at,
  hours,
  notes
)
select
  center_id,
  id,
  current_date,
  engine_hours,
  'Lectura inicial migrada desde la ficha del barco.'
from public.boats
where engine_hours is not null
  and not exists (
    select 1
    from public.boat_engine_hour_readings readings
    where readings.center_id = boats.center_id
      and readings.boat_id = boats.id
  );

alter table public.boats
  drop column if exists engine_hours;

create table if not exists public.boat_staff_assignments (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  boat_id uuid not null,
  staff_id uuid not null,
  primary_skype boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint boat_staff_assignments_boat_center_fk
    foreign key (boat_id, center_id)
    references public.boats(id, center_id)
    on delete cascade,
  constraint boat_staff_assignments_staff_center_fk
    foreign key (staff_id, center_id)
    references public.staff(id, center_id)
    on delete cascade
);

alter table public.boat_staff_assignments
  rename column primary_skype to primary_skipper;

create unique index if not exists boat_staff_assignments_boat_staff_unique
  on public.boat_staff_assignments (boat_id, staff_id);
create unique index if not exists boat_staff_assignments_one_primary_idx
  on public.boat_staff_assignments (boat_id)
  where primary_skipper;
create index if not exists boat_staff_assignments_center_boat_idx
  on public.boat_staff_assignments (center_id, boat_id);
create index if not exists boat_staff_assignments_staff_idx
  on public.boat_staff_assignments (staff_id);

drop trigger if exists boat_engine_hour_readings_set_updated_at on public.boat_engine_hour_readings;
create trigger boat_engine_hour_readings_set_updated_at
before update on public.boat_engine_hour_readings
for each row execute function public.set_updated_at();

drop trigger if exists boat_staff_assignments_set_updated_at on public.boat_staff_assignments;
create trigger boat_staff_assignments_set_updated_at
before update on public.boat_staff_assignments
for each row execute function public.set_updated_at();

alter table public.boat_engine_hour_readings enable row level security;
alter table public.boat_staff_assignments enable row level security;

grant select, insert, update, delete on public.boat_engine_hour_readings to service_role;
grant select, insert, update, delete on public.boat_staff_assignments to service_role;

with skipper_staff as (
  select
    staff.id,
    staff.center_id,
    row_number() over (partition by staff.center_id order by staff.first_name, staff.last_name) as rn
  from public.staff
  join public.staff_positions
    on staff_positions.center_id = staff.center_id
    and staff_positions.staff_id = staff.id
  join public.positions
    on positions.center_id = staff.center_id
    and positions.id = staff_positions.position_id
  where staff.center_id = '00000000-0000-4000-8000-000000000001'::uuid
    and positions.name = 'Patrón'
),
demo_boats as (
  select id, center_id, row_number() over (order by sort_order, name) as rn
  from public.boats
  where center_id = '00000000-0000-4000-8000-000000000001'::uuid
)
insert into public.boat_staff_assignments (
  center_id,
  boat_id,
  staff_id,
  primary_skipper
)
select
  demo_boats.center_id,
  demo_boats.id,
  skipper_staff.id,
  skipper_staff.rn = 1
from demo_boats
join skipper_staff
  on skipper_staff.center_id = demo_boats.center_id
  and skipper_staff.rn <= case when demo_boats.rn = 1 then 2 else 1 end
on conflict (boat_id, staff_id) do update set
  primary_skipper = excluded.primary_skipper;
