do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'users_id_center_id_unique'
      and conrelid = 'public.users'::regclass
  ) then
    alter table public.users
      add constraint users_id_center_id_unique unique (id, center_id);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'positions_id_center_id_unique'
      and conrelid = 'public.positions'::regclass
  ) then
    alter table public.positions
      add constraint positions_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  user_id uuid,
  first_name text not null,
  last_name text,
  avatar_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_user_center_fk
    foreign key (user_id, center_id)
    references public.users(id, center_id)
    on delete restrict
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'staff_id_center_id_unique'
      and conrelid = 'public.staff'::regclass
  ) then
    alter table public.staff
      add constraint staff_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create table if not exists public.staff_positions (
  center_id uuid not null references public.centers(id) on delete cascade,
  staff_id uuid not null,
  position_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (staff_id, position_id),
  constraint staff_positions_staff_center_fk
    foreign key (staff_id, center_id)
    references public.staff(id, center_id)
    on delete cascade,
  constraint staff_positions_position_center_fk
    foreign key (position_id, center_id)
    references public.positions(id, center_id)
    on delete restrict
);

create unique index if not exists staff_center_user_unique
  on public.staff (center_id, user_id)
  where user_id is not null;

create index if not exists staff_center_id_idx on public.staff (center_id);
create index if not exists staff_center_active_idx on public.staff (center_id, active);
create index if not exists staff_positions_center_id_idx on public.staff_positions (center_id);
create index if not exists staff_positions_position_id_idx on public.staff_positions (position_id);

drop trigger if exists staff_set_updated_at on public.staff;
create trigger staff_set_updated_at
before update on public.staff
for each row execute function public.set_updated_at();

alter table public.staff enable row level security;
alter table public.staff_positions enable row level security;

grant select, insert, update, delete on public.staff to service_role;
grant select, insert, update, delete on public.staff_positions to service_role;

with seed_staff(id, email, first_name, last_name, avatar_url, active, position_names) as (
  values
    (
      '00000000-0000-4000-8000-000000001001'::uuid,
      'marina@diveydemo.com',
      'Marina',
      'Soler',
      '/images/user/owner.jpg',
      true,
      array['Instructor']::text[]
    ),
    (
      '00000000-0000-4000-8000-000000001002'::uuid,
      'carlos@diveydemo.com',
      'Carlos',
      'Medina',
      null,
      true,
      array['Patrón']::text[]
    ),
    (
      '00000000-0000-4000-8000-000000001003'::uuid,
      'lucia@diveydemo.com',
      'Lucía',
      'Paredes',
      null,
      true,
      array['Recepción']::text[]
    ),
    (
      '00000000-0000-4000-8000-000000001004'::uuid,
      null,
      'Pablo',
      'Rivas',
      null,
      true,
      array['Divemaster']::text[]
    ),
    (
      '00000000-0000-4000-8000-000000001005'::uuid,
      null,
      'Nerea',
      'Vidal',
      null,
      false,
      array['Auxiliar']::text[]
    )
),
inserted_staff as (
  insert into public.staff (
    id,
    center_id,
    user_id,
    first_name,
    last_name,
    avatar_url,
    active
  )
  select
    seed_staff.id,
    '00000000-0000-4000-8000-000000000001'::uuid,
    users.id,
    seed_staff.first_name,
    seed_staff.last_name,
    seed_staff.avatar_url,
    seed_staff.active
  from seed_staff
  left join public.users
    on users.center_id = '00000000-0000-4000-8000-000000000001'::uuid
    and users.email = seed_staff.email
  on conflict (id) do update set
    user_id = excluded.user_id,
    first_name = excluded.first_name,
    last_name = excluded.last_name,
    avatar_url = excluded.avatar_url,
    active = excluded.active
  returning id
)
insert into public.staff_positions (center_id, staff_id, position_id)
select
  '00000000-0000-4000-8000-000000000001'::uuid,
  seed_staff.id,
  positions.id
from seed_staff
join public.positions
  on positions.center_id = '00000000-0000-4000-8000-000000000001'::uuid
  and positions.name = any(seed_staff.position_names)
on conflict do nothing;
