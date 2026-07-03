create table if not exists public.default_dive_pass_addons (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  addon_key text not null,
  name text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, addon_key)
);

create table if not exists public.center_dive_pass_addon_defaults (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  addon_key text not null,
  name text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (center_id, addon_key)
);

create table if not exists public.dive_passes (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  name text not null,
  color_id text not null references public.role_colors(id),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'dive_passes_id_center_id_unique'
      and conrelid = 'public.dive_passes'::regclass
  ) then
    alter table public.dive_passes
      add constraint dive_passes_id_center_id_unique unique (id, center_id);
  end if;
end $$;

create unique index if not exists dive_passes_center_name_unique
  on public.dive_passes (center_id, lower(name));
create index if not exists dive_passes_center_id_idx on public.dive_passes (center_id);
create index if not exists dive_passes_center_active_idx on public.dive_passes (center_id, active);

create table if not exists public.dive_pass_prices (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  dive_pass_id uuid not null,
  start_date date not null,
  end_date date,
  price_amount numeric(12,2) not null check (price_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dive_pass_prices_pass_center_fk
    foreign key (dive_pass_id, center_id)
    references public.dive_passes(id, center_id)
    on delete cascade,
  constraint dive_pass_prices_date_order_chk
    check (end_date is null or end_date >= start_date),
  unique (center_id, dive_pass_id, start_date)
);

create index if not exists dive_pass_prices_center_pass_idx
  on public.dive_pass_prices (center_id, dive_pass_id);
create index if not exists dive_pass_prices_current_idx
  on public.dive_pass_prices (center_id, dive_pass_id, start_date, end_date);

create table if not exists public.dive_pass_addons (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  dive_pass_id uuid not null,
  addon_key text,
  name text not null,
  price_amount numeric(12,2) not null default 0 check (price_amount >= 0),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dive_pass_addons_pass_center_fk
    foreign key (dive_pass_id, center_id)
    references public.dive_passes(id, center_id)
    on delete cascade
);

create index if not exists dive_pass_addons_center_pass_idx
  on public.dive_pass_addons (center_id, dive_pass_id);

drop trigger if exists center_dive_pass_addon_defaults_set_updated_at on public.center_dive_pass_addon_defaults;
create trigger center_dive_pass_addon_defaults_set_updated_at
before update on public.center_dive_pass_addon_defaults
for each row execute function public.set_updated_at();

drop trigger if exists dive_passes_set_updated_at on public.dive_passes;
create trigger dive_passes_set_updated_at
before update on public.dive_passes
for each row execute function public.set_updated_at();

drop trigger if exists dive_pass_prices_set_updated_at on public.dive_pass_prices;
create trigger dive_pass_prices_set_updated_at
before update on public.dive_pass_prices
for each row execute function public.set_updated_at();

drop trigger if exists dive_pass_addons_set_updated_at on public.dive_pass_addons;
create trigger dive_pass_addons_set_updated_at
before update on public.dive_pass_addons
for each row execute function public.set_updated_at();

alter table public.default_dive_pass_addons enable row level security;
alter table public.center_dive_pass_addon_defaults enable row level security;
alter table public.dive_passes enable row level security;
alter table public.dive_pass_prices enable row level security;
alter table public.dive_pass_addons enable row level security;

grant select, insert, update, delete on public.default_dive_pass_addons to service_role;
grant select, insert, update, delete on public.center_dive_pass_addon_defaults to service_role;
grant select, insert, update, delete on public.dive_passes to service_role;
grant select, insert, update, delete on public.dive_pass_prices to service_role;
grant select, insert, update, delete on public.dive_pass_addons to service_role;

insert into public.default_dive_pass_addons (locale, addon_key, name, sort_order, active) values
  ('es', 'bcd', 'Chaleco / BCD', 10, true),
  ('es', 'wetsuit', 'Traje húmedo', 20, true),
  ('es', 'dry_suit', 'Traje seco', 30, true),
  ('es', 'weights', 'Lastre', 40, true),
  ('es', 'boots', 'Escarpines', 50, true),
  ('es', 'fins', 'Aletas', 60, true),
  ('en', 'bcd', 'BCD', 10, true),
  ('en', 'wetsuit', 'Wetsuit', 20, true),
  ('en', 'dry_suit', 'Dry suit', 30, true),
  ('en', 'weights', 'Weights', 40, true),
  ('en', 'boots', 'Boots', 50, true),
  ('en', 'fins', 'Fins', 60, true)
on conflict (locale, addon_key) do update set
  name = excluded.name,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.center_dive_pass_addon_defaults (
  center_id,
  addon_key,
  name,
  sort_order,
  active
)
select
  centers.id,
  defaults.addon_key,
  defaults.name,
  defaults.sort_order,
  defaults.active
from public.centers
join public.default_dive_pass_addons defaults
  on defaults.locale = case
    when exists (
      select 1
      from public.default_dive_pass_addons locale_defaults
      where locale_defaults.locale = centers.locale
    ) then centers.locale
    else 'es'
  end
where defaults.active = true
on conflict (center_id, addon_key) do update set
  name = excluded.name,
  sort_order = excluded.sort_order,
  active = excluded.active;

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
  v_addons_locale text;
begin
  select case
    when exists (select 1 from public.default_roles where locale = v_locale) then v_locale
    else 'es'
  end into v_roles_locale;

  select case
    when exists (select 1 from public.default_positions where locale = v_locale) then v_locale
    else 'es'
  end into v_positions_locale;

  select case
    when exists (select 1 from public.default_dive_pass_addons where locale = v_locale) then v_locale
    else 'es'
  end into v_addons_locale;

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
    sort_order
  )
  select
    v_center_id,
    name,
    description,
    assigned_people_count,
    sort_order
  from public.default_positions
  where locale = v_positions_locale
  order by sort_order;

  insert into public.center_dive_pass_addon_defaults (
    center_id,
    addon_key,
    name,
    sort_order,
    active
  )
  select
    v_center_id,
    addon_key,
    name,
    sort_order,
    active
  from public.default_dive_pass_addons
  where locale = v_addons_locale
    and active = true
  order by sort_order;

  return v_center_id;
end;
$$;

grant execute on function public.create_center_with_default_roles(text, text) to service_role;
