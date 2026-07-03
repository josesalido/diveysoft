create table if not exists public.boats (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  name text not null,
  photo_url text,
  registration_number text not null default '',
  registration_list text not null default 'sixth',
  status text not null default 'operational'
    check (status in ('operational', 'maintenance', 'inactive')),
  home_port text not null default '',
  mooring_location text not null default '',
  length_m numeric(6,2) check (length_m is null or length_m >= 0),
  beam_m numeric(6,2) check (beam_m is null or beam_m >= 0),
  engine_count integer not null default 1 check (engine_count >= 0),
  engine_power_hp integer check (engine_power_hp is null or engine_power_hp >= 0),
  fuel_tank_liters integer check (fuel_tank_liters is null or fuel_tank_liters >= 0),
  engine_hours numeric(10,1) check (engine_hours is null or engine_hours >= 0),
  capacity_basis text not null default 'people_total'
    check (capacity_basis in ('people_total', 'passengers_only')),
  authorized_people_total integer check (authorized_people_total is null or authorized_people_total >= 0),
  authorized_passengers integer check (authorized_passengers is null or authorized_passengers >= 0),
  required_crew_count integer not null default 1 check (required_crew_count >= 0),
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'boats_id_center_id_unique'
      and conrelid = 'public.boats'::regclass
  ) then
    alter table public.boats
      add constraint boats_id_center_id_unique unique (id, center_id);
  end if;
end $$;

create unique index if not exists boats_center_name_unique
  on public.boats (center_id, lower(name));
create index if not exists boats_center_id_idx on public.boats (center_id);
create index if not exists boats_center_status_idx on public.boats (center_id, status);

create table if not exists public.default_boat_document_templates (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  template_key text not null,
  name text not null,
  alert_days_before integer not null default 30 check (alert_days_before >= 0),
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, template_key)
);

create table if not exists public.boat_documents (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  boat_id uuid not null,
  document_type_key text not null,
  name text not null,
  file_url text,
  issue_date date,
  expires_at date,
  alert_days_before integer not null default 30 check (alert_days_before >= 0),
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint boat_documents_boat_center_fk
    foreign key (boat_id, center_id)
    references public.boats(id, center_id)
    on delete cascade
);

create index if not exists boat_documents_center_boat_idx
  on public.boat_documents (center_id, boat_id);
create index if not exists boat_documents_expires_at_idx
  on public.boat_documents (center_id, expires_at);

create table if not exists public.default_boat_checklist_items (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  item_key text not null,
  name text not null,
  category_key text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, item_key)
);

create table if not exists public.boat_checklist_items (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  boat_id uuid not null,
  item_key text,
  name text not null,
  category_key text not null default 'custom',
  status text not null default 'unknown'
    check (status in ('ok', 'review', 'critical', 'unknown')),
  notes text not null default '',
  last_checked_at date,
  next_check_at date,
  sort_order integer not null default 0,
  custom boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint boat_checklist_items_boat_center_fk
    foreign key (boat_id, center_id)
    references public.boats(id, center_id)
    on delete cascade
);

create index if not exists boat_checklist_items_center_boat_idx
  on public.boat_checklist_items (center_id, boat_id);
create index if not exists boat_checklist_items_status_idx
  on public.boat_checklist_items (center_id, status);

create table if not exists public.boat_maintenance_records (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  boat_id uuid not null,
  title text not null,
  maintenance_type_key text not null default 'general',
  performed_at date not null default current_date,
  provider text not null default '',
  cost_amount numeric(12,2) check (cost_amount is null or cost_amount >= 0),
  engine_hours numeric(10,1) check (engine_hours is null or engine_hours >= 0),
  next_due_at date,
  next_due_engine_hours numeric(10,1) check (next_due_engine_hours is null or next_due_engine_hours >= 0),
  attachment_url text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint boat_maintenance_records_boat_center_fk
    foreign key (boat_id, center_id)
    references public.boats(id, center_id)
    on delete cascade
);

create index if not exists boat_maintenance_records_center_boat_idx
  on public.boat_maintenance_records (center_id, boat_id);
create index if not exists boat_maintenance_records_next_due_idx
  on public.boat_maintenance_records (center_id, next_due_at);

create table if not exists public.boat_fuel_logs (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  boat_id uuid not null,
  purchased_at date not null default current_date,
  liters numeric(10,2) not null check (liters >= 0),
  unit_price numeric(10,3) check (unit_price is null or unit_price >= 0),
  total_amount numeric(12,2) check (total_amount is null or total_amount >= 0),
  provider text not null default '',
  engine_hours numeric(10,1) check (engine_hours is null or engine_hours >= 0),
  receipt_url text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint boat_fuel_logs_boat_center_fk
    foreign key (boat_id, center_id)
    references public.boats(id, center_id)
    on delete cascade
);

create index if not exists boat_fuel_logs_center_boat_idx
  on public.boat_fuel_logs (center_id, boat_id);
create index if not exists boat_fuel_logs_purchased_at_idx
  on public.boat_fuel_logs (center_id, purchased_at);

create table if not exists public.boat_staff_requirements (
  center_id uuid not null,
  boat_id uuid not null,
  position_id uuid not null,
  required_count integer not null default 1 check (required_count > 0),
  created_at timestamptz not null default now(),
  primary key (boat_id, position_id),
  constraint boat_staff_requirements_boat_center_fk
    foreign key (boat_id, center_id)
    references public.boats(id, center_id)
    on delete cascade,
  constraint boat_staff_requirements_position_center_fk
    foreign key (position_id, center_id)
    references public.positions(id, center_id)
    on delete cascade
);

create index if not exists boat_staff_requirements_center_boat_idx
  on public.boat_staff_requirements (center_id, boat_id);
create index if not exists boat_staff_requirements_position_idx
  on public.boat_staff_requirements (position_id);

drop trigger if exists boats_set_updated_at on public.boats;
create trigger boats_set_updated_at
before update on public.boats
for each row execute function public.set_updated_at();

drop trigger if exists boat_documents_set_updated_at on public.boat_documents;
create trigger boat_documents_set_updated_at
before update on public.boat_documents
for each row execute function public.set_updated_at();

drop trigger if exists boat_checklist_items_set_updated_at on public.boat_checklist_items;
create trigger boat_checklist_items_set_updated_at
before update on public.boat_checklist_items
for each row execute function public.set_updated_at();

drop trigger if exists boat_maintenance_records_set_updated_at on public.boat_maintenance_records;
create trigger boat_maintenance_records_set_updated_at
before update on public.boat_maintenance_records
for each row execute function public.set_updated_at();

drop trigger if exists boat_fuel_logs_set_updated_at on public.boat_fuel_logs;
create trigger boat_fuel_logs_set_updated_at
before update on public.boat_fuel_logs
for each row execute function public.set_updated_at();

alter table public.boats enable row level security;
alter table public.default_boat_document_templates enable row level security;
alter table public.boat_documents enable row level security;
alter table public.default_boat_checklist_items enable row level security;
alter table public.boat_checklist_items enable row level security;
alter table public.boat_maintenance_records enable row level security;
alter table public.boat_fuel_logs enable row level security;
alter table public.boat_staff_requirements enable row level security;

grant select, insert, update, delete on public.boats to service_role;
grant select, insert, update, delete on public.default_boat_document_templates to service_role;
grant select, insert, update, delete on public.boat_documents to service_role;
grant select, insert, update, delete on public.default_boat_checklist_items to service_role;
grant select, insert, update, delete on public.boat_checklist_items to service_role;
grant select, insert, update, delete on public.boat_maintenance_records to service_role;
grant select, insert, update, delete on public.boat_fuel_logs to service_role;
grant select, insert, update, delete on public.boat_staff_requirements to service_role;

insert into public.default_boat_document_templates (
  locale,
  template_key,
  name,
  alert_days_before,
  sort_order,
  active
) values
  ('es', 'navigation_certificate', 'Certificado de navegabilidad', 60, 10, true),
  ('es', 'navigation_permit', 'Certificado de registro / permiso de navegación', 60, 20, true),
  ('es', 'dispatch_crew_role', 'Rol de despacho y dotación', 30, 30, true),
  ('es', 'insurance', 'Seguro', 30, 40, true),
  ('es', 'marpol_receipt', 'Recibo de residuos MARPOL', 30, 50, true),
  ('es', 'radio_license', 'Licencia de radio / VHF', 60, 60, true),
  ('es', 'other', 'Otro documento', 30, 70, false),
  ('en', 'navigation_certificate', 'Navigation certificate', 60, 10, true),
  ('en', 'navigation_permit', 'Registration certificate / navigation permit', 60, 20, true),
  ('en', 'dispatch_crew_role', 'Crew and dispatch role', 30, 30, true),
  ('en', 'insurance', 'Insurance', 30, 40, true),
  ('en', 'marpol_receipt', 'MARPOL waste receipt', 30, 50, true),
  ('en', 'radio_license', 'Radio / VHF license', 60, 60, true),
  ('en', 'other', 'Other document', 30, 70, false)
on conflict (locale, template_key) do update set
  name = excluded.name,
  alert_days_before = excluded.alert_days_before,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.default_boat_checklist_items (
  locale,
  item_key,
  name,
  category_key,
  sort_order,
  active
) values
  ('es', 'hull', 'Casco', 'structure', 10, true),
  ('es', 'engine', 'Motor', 'engine', 20, true),
  ('es', 'propeller', 'Hélice', 'engine', 30, true),
  ('es', 'ladder', 'Escalera', 'access', 40, true),
  ('es', 'anchor', 'Fondeo', 'safety', 50, true),
  ('es', 'bilge_pump', 'Achique', 'safety', 60, true),
  ('es', 'first_aid', 'Botiquín', 'safety', 70, true),
  ('es', 'fire_extinguishers', 'Extintores', 'safety', 80, true),
  ('es', 'life_jackets', 'Chalecos salvavidas', 'safety', 90, true),
  ('es', 'vhf', 'Radio VHF', 'electronics', 100, true),
  ('es', 'gps_depth_sounder', 'GPS / sonda', 'electronics', 110, true),
  ('en', 'hull', 'Hull', 'structure', 10, true),
  ('en', 'engine', 'Engine', 'engine', 20, true),
  ('en', 'propeller', 'Propeller', 'engine', 30, true),
  ('en', 'ladder', 'Ladder', 'access', 40, true),
  ('en', 'anchor', 'Anchor', 'safety', 50, true),
  ('en', 'bilge_pump', 'Bilge pump', 'safety', 60, true),
  ('en', 'first_aid', 'First aid kit', 'safety', 70, true),
  ('en', 'fire_extinguishers', 'Fire extinguishers', 'safety', 80, true),
  ('en', 'life_jackets', 'Life jackets', 'safety', 90, true),
  ('en', 'vhf', 'VHF radio', 'electronics', 100, true),
  ('en', 'gps_depth_sounder', 'GPS / depth sounder', 'electronics', 110, true)
on conflict (locale, item_key) do update set
  name = excluded.name,
  category_key = excluded.category_key,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.boats (
  id,
  center_id,
  name,
  photo_url,
  registration_number,
  registration_list,
  status,
  home_port,
  mooring_location,
  length_m,
  beam_m,
  engine_count,
  engine_power_hp,
  fuel_tank_liters,
  engine_hours,
  capacity_basis,
  authorized_people_total,
  authorized_passengers,
  required_crew_count,
  notes,
  sort_order
) values
  (
    '00000000-0000-4000-8000-000000000201',
    '00000000-0000-4000-8000-000000000001',
    'Divey One',
    'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=1200&q=80',
    '6ª-BA-2-18',
    'sixth',
    'operational',
    'Port de Sóller',
    'Pantalán B · Amarre 12',
    8.40,
    2.95,
    1,
    300,
    420,
    1248.5,
    'people_total',
    12,
    null,
    2,
    'Embarcación principal para salidas dobles de mañana.',
    10
  ),
  (
    '00000000-0000-4000-8000-000000000202',
    '00000000-0000-4000-8000-000000000001',
    'Marina Norte',
    'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=80',
    '6ª-PM-7-21',
    'sixth',
    'maintenance',
    'Puerto de Alcúdia',
    'Marina seca',
    6.80,
    2.52,
    1,
    150,
    220,
    694.0,
    'passengers_only',
    null,
    8,
    1,
    'Barco auxiliar para grupos reducidos y snorkel.',
    20
  )
on conflict (id) do update set
  name = excluded.name,
  photo_url = excluded.photo_url,
  registration_number = excluded.registration_number,
  registration_list = excluded.registration_list,
  status = excluded.status,
  home_port = excluded.home_port,
  mooring_location = excluded.mooring_location,
  length_m = excluded.length_m,
  beam_m = excluded.beam_m,
  engine_count = excluded.engine_count,
  engine_power_hp = excluded.engine_power_hp,
  fuel_tank_liters = excluded.fuel_tank_liters,
  engine_hours = excluded.engine_hours,
  capacity_basis = excluded.capacity_basis,
  authorized_people_total = excluded.authorized_people_total,
  authorized_passengers = excluded.authorized_passengers,
  required_crew_count = excluded.required_crew_count,
  notes = excluded.notes,
  sort_order = excluded.sort_order;

insert into public.boat_documents (
  center_id,
  boat_id,
  document_type_key,
  name,
  issue_date,
  expires_at,
  alert_days_before,
  sort_order
)
select
  boats.center_id,
  boats.id,
  templates.template_key,
  templates.name,
  case templates.template_key
    when 'navigation_certificate' then '2024-04-15'::date
    when 'insurance' then '2026-01-10'::date
    when 'marpol_receipt' then '2026-02-05'::date
    else null
  end,
  case templates.template_key
    when 'navigation_certificate' then '2029-04-15'::date
    when 'insurance' then '2027-01-10'::date
    when 'marpol_receipt' then '2027-02-05'::date
    else null
  end,
  templates.alert_days_before,
  templates.sort_order
from public.boats
join public.default_boat_document_templates templates
  on templates.locale = 'es'
  and templates.active = true
where boats.center_id = '00000000-0000-4000-8000-000000000001'::uuid
on conflict do nothing;

insert into public.boat_checklist_items (
  center_id,
  boat_id,
  item_key,
  name,
  category_key,
  status,
  last_checked_at,
  next_check_at,
  sort_order,
  custom
)
select
  boats.center_id,
  boats.id,
  defaults.item_key,
  defaults.name,
  defaults.category_key,
  case
    when defaults.item_key in ('ladder', 'bilge_pump') and boats.id = '00000000-0000-4000-8000-000000000202'::uuid then 'review'
    when defaults.item_key = 'hull' and boats.id = '00000000-0000-4000-8000-000000000202'::uuid then 'critical'
    else 'ok'
  end,
  '2026-06-15'::date,
  '2026-07-15'::date,
  defaults.sort_order,
  false
from public.boats
join public.default_boat_checklist_items defaults
  on defaults.locale = 'es'
  and defaults.active = true
where boats.center_id = '00000000-0000-4000-8000-000000000001'::uuid
on conflict do nothing;

insert into public.boat_maintenance_records (
  center_id,
  boat_id,
  title,
  maintenance_type_key,
  performed_at,
  provider,
  cost_amount,
  engine_hours,
  next_due_at,
  next_due_engine_hours,
  notes
) values
  (
    '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000201',
    'Revisión anual de motor',
    'engine',
    '2026-03-12',
    'Náutica Tramuntana',
    680.00,
    1190.0,
    '2027-03-12',
    1440.0,
    'Cambio de aceite, filtros y revisión de cola.'
  ),
  (
    '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000202',
    'Reparación de casco',
    'hull',
    '2026-06-20',
    'Varadero Alcúdia',
    1250.00,
    694.0,
    '2026-07-20',
    null,
    'Pendiente de segunda revisión visual antes de volver a servicio.'
  )
on conflict do nothing;

insert into public.boat_fuel_logs (
  center_id,
  boat_id,
  purchased_at,
  liters,
  unit_price,
  total_amount,
  provider,
  engine_hours,
  notes
) values
  (
    '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000201',
    '2026-06-28',
    146.50,
    1.72,
    251.98,
    'Marina fuel',
    1248.5,
    'Repostaje antes de salidas dobles.'
  ),
  (
    '00000000-0000-4000-8000-000000000001',
    '00000000-0000-4000-8000-000000000202',
    '2026-06-18',
    82.00,
    1.76,
    144.32,
    'Marina fuel',
    694.0,
    'Repostaje previo a varada.'
  )
on conflict do nothing;

insert into public.boat_staff_requirements (
  center_id,
  boat_id,
  position_id,
  required_count
)
select
  boats.center_id,
  boats.id,
  positions.id,
  case when positions.name = 'Patrón' then 1 else 1 end
from public.boats
join public.positions
  on positions.center_id = boats.center_id
  and positions.name in ('Patrón', 'Auxiliar')
where boats.center_id = '00000000-0000-4000-8000-000000000001'::uuid
on conflict (boat_id, position_id) do update set
  required_count = excluded.required_count;
