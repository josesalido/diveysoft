create extension if not exists pgcrypto with schema extensions;

create table if not exists public.centers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  locale text not null default 'es',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.role_colors (
  id text primary key,
  bg_color text not null,
  text_color text not null,
  border_color text not null,
  sort_order integer not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.default_roles (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  role_key text not null,
  name text not null,
  color_id text not null references public.role_colors(id),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, role_key)
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  name text not null,
  color_id text not null references public.role_colors(id),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists roles_center_name_unique
  on public.roles (center_id, lower(name));

create index if not exists roles_center_id_idx on public.roles (center_id);
create index if not exists roles_color_id_idx on public.roles (color_id);
create index if not exists default_roles_locale_idx on public.default_roles (locale);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists centers_set_updated_at on public.centers;
create trigger centers_set_updated_at
before update on public.centers
for each row execute function public.set_updated_at();

drop trigger if exists roles_set_updated_at on public.roles;
create trigger roles_set_updated_at
before update on public.roles
for each row execute function public.set_updated_at();

alter table public.centers enable row level security;
alter table public.role_colors enable row level security;
alter table public.default_roles enable row level security;
alter table public.roles enable row level security;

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
  v_defaults_locale text;
begin
  select case
    when exists (select 1 from public.default_roles where locale = v_locale) then v_locale
    else 'es'
  end into v_defaults_locale;

  insert into public.centers (name, locale)
  values (p_name, v_locale)
  returning id into v_center_id;

  insert into public.roles (center_id, name, color_id, sort_order, active)
  select v_center_id, name, color_id, sort_order, active
  from public.default_roles
  where locale = v_defaults_locale
  order by sort_order;

  return v_center_id;
end;
$$;

insert into public.role_colors (id, bg_color, text_color, border_color, sort_order) values
  ('teal', '#DDF5F1', '#0E6672', '#B6E7E2', 10),
  ('aqua', '#E0F7FA', '#087284', '#B8EAF0', 20),
  ('mint', '#E0F7EA', '#178A54', '#B8EBCF', 30),
  ('emerald', '#DCFCE7', '#166534', '#BBF7D0', 40),
  ('blue', '#E0F2FE', '#075985', '#BAE6FD', 50),
  ('sky', '#EAF6FF', '#0B6C9D', '#C7E9FF', 60),
  ('indigo', '#EEF2FF', '#4338CA', '#C7D2FE', 70),
  ('violet', '#F3E8FF', '#6D28D9', '#DDD6FE', 80),
  ('rose', '#FFE4E6', '#BE123C', '#FECDD3', 90),
  ('coral', '#FFE7E3', '#D64535', '#F5BDB4', 100),
  ('amber', '#FFF3DA', '#C77400', '#F5D9A6', 110),
  ('sand', '#F7F0E2', '#7A5B22', '#E9D7B3', 120),
  ('slate', '#EEF3F5', '#3F5561', '#D7E2E6', 130),
  ('cyan', '#DFF7F9', '#0E7490', '#AEE9EF', 140),
  ('lime', '#ECFCCB', '#4D7C0F', '#D9F99D', 150),
  ('green', '#E7F8E8', '#23733A', '#C6EFCB', 160),
  ('orange', '#FFEDD5', '#C2410C', '#FED7AA', 170),
  ('pink', '#FCE7F3', '#BE185D', '#FBCFE8', 180),
  ('purple', '#F1EAFE', '#6B21A8', '#D8B4FE', 190),
  ('gray', '#F1F5F9', '#475569', '#CBD5E1', 200),
  ('navy', '#E7EEF4', '#244763', '#CBDCE8', 210),
  ('olive', '#F0F4D8', '#596B16', '#DDE8A9', 220),
  ('brown', '#F4E9DF', '#79512A', '#E2C7AF', 230),
  ('red', '#FEE2E2', '#B91C1C', '#FECACA', 240)
on conflict (id) do update set
  bg_color = excluded.bg_color,
  text_color = excluded.text_color,
  border_color = excluded.border_color,
  sort_order = excluded.sort_order,
  active = true;

insert into public.default_roles (locale, role_key, name, color_id, sort_order, active) values
  ('es', 'owner', 'Propietario', 'teal', 10, true),
  ('es', 'admin', 'Administrador', 'blue', 20, true),
  ('es', 'reception', 'Recepción', 'amber', 30, true),
  ('es', 'instructor', 'Instructor', 'mint', 40, true),
  ('es', 'readonly', 'Solo lectura', 'slate', 50, true),
  ('en', 'owner', 'Owner', 'teal', 10, true),
  ('en', 'admin', 'Administrator', 'blue', 20, true),
  ('en', 'reception', 'Reception', 'amber', 30, true),
  ('en', 'instructor', 'Instructor', 'mint', 40, true),
  ('en', 'readonly', 'Read only', 'slate', 50, true)
on conflict (locale, role_key) do update set
  name = excluded.name,
  color_id = excluded.color_id,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.centers (id, name, locale)
values ('00000000-0000-4000-8000-000000000001', 'Divey Demo Center', 'es')
on conflict (id) do update set
  name = excluded.name,
  locale = excluded.locale;

insert into public.roles (center_id, name, color_id, sort_order, active)
select '00000000-0000-4000-8000-000000000001', name, color_id, sort_order, active
from public.default_roles
where locale = 'es'
on conflict do nothing;
