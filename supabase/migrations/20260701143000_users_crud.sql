do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'roles_id_center_id_unique'
      and conrelid = 'public.roles'::regclass
  ) then
    alter table public.roles
      add constraint roles_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  role_id uuid not null,
  first_name text not null,
  last_name text,
  email text not null,
  avatar_url text,
  last_access_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint users_email_lowercase check (email = lower(email)),
  constraint users_role_center_fk
    foreign key (role_id, center_id)
    references public.roles(id, center_id)
    on delete restrict
);

create unique index if not exists users_center_email_unique
  on public.users (center_id, email);

create index if not exists users_center_id_idx on public.users (center_id);
create index if not exists users_role_id_idx on public.users (role_id);
create index if not exists users_center_active_idx on public.users (center_id, active);

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row execute function public.set_updated_at();

alter table public.users enable row level security;

grant select, insert, update, delete on public.users to service_role;

with seed_users(email, first_name, last_name, role_name, last_access_at, active, avatar_url) as (
  values
    ('marina@diveydemo.com', 'Marina', 'Soler', 'Propietario', now() - interval '2 hours', true, '/images/user/owner.jpg'),
    ('carlos@diveydemo.com', 'Carlos', 'Medina', 'Administrador', now() - interval '1 day', true, null),
    ('lucia@diveydemo.com', 'Lucía', 'Paredes', 'Recepción', timestamp with time zone '2026-06-29 12:08:00+02', true, null),
    ('anamaria@diveydemo.com', 'Ana María', null, 'Instructor', timestamp with time zone '2026-06-24 08:55:00+02', false, null),
    ('leo@diveydemo.com', 'Leo', null, 'Instructor', null, false, null)
)
insert into public.users (
  center_id,
  role_id,
  first_name,
  last_name,
  email,
  avatar_url,
  last_access_at,
  active
)
select
  '00000000-0000-4000-8000-000000000001'::uuid,
  roles.id,
  seed_users.first_name,
  seed_users.last_name,
  seed_users.email,
  seed_users.avatar_url,
  seed_users.last_access_at,
  seed_users.active
from seed_users
join public.roles
  on roles.center_id = '00000000-0000-4000-8000-000000000001'::uuid
  and roles.name = seed_users.role_name
on conflict (center_id, email) do update set
  role_id = excluded.role_id,
  first_name = excluded.first_name,
  last_name = excluded.last_name,
  avatar_url = excluded.avatar_url,
  last_access_at = excluded.last_access_at,
  active = excluded.active;
