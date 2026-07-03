create table if not exists public.default_store_categories (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  category_key text not null,
  parent_key text,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, category_key)
);

create table if not exists public.default_store_category_fields (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  category_key text not null,
  field_key text not null,
  label text not null,
  field_type text not null,
  required boolean not null default false,
  help_text text not null default '',
  placeholder text not null default '',
  unit text,
  default_value text,
  price_driver boolean not null default false,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, category_key, field_key),
  constraint default_store_category_fields_type_chk
    check (field_type in ('text', 'number', 'select', 'radio', 'checkbox', 'textarea', 'file')),
  constraint default_store_category_fields_price_driver_chk
    check (price_driver = false or field_type in ('select', 'radio'))
);

create table if not exists public.default_store_category_field_options (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  category_key text not null,
  field_key text not null,
  option_key text not null,
  label text not null,
  default_selected boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, category_key, field_key, option_key)
);

create table if not exists public.store_categories (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  parent_id uuid,
  category_key text,
  name text not null,
  slug text not null,
  description text not null default '',
  image_url text,
  path text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  online_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'store_categories_id_center_id_unique'
      and conrelid = 'public.store_categories'::regclass
  ) then
    alter table public.store_categories
      add constraint store_categories_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'store_categories_parent_center_fk'
      and conrelid = 'public.store_categories'::regclass
  ) then
    alter table public.store_categories
      add constraint store_categories_parent_center_fk
      foreign key (parent_id, center_id)
      references public.store_categories(id, center_id)
      on delete cascade;
  end if;
end;
$$;

create unique index if not exists store_categories_center_parent_slug_unique
  on public.store_categories (center_id, coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(slug));
create unique index if not exists store_categories_center_key_unique
  on public.store_categories (center_id, category_key)
  where category_key is not null;
create index if not exists store_categories_center_parent_idx
  on public.store_categories (center_id, parent_id, sort_order, name);
create index if not exists store_categories_center_path_idx
  on public.store_categories (center_id, path);

create table if not exists public.store_category_fields (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  category_id uuid not null,
  source_field_id uuid,
  field_key text not null,
  label text not null,
  field_type text not null,
  required boolean not null default false,
  help_text text not null default '',
  placeholder text not null default '',
  unit text,
  default_value text,
  price_driver boolean not null default false,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_category_fields_category_center_fk
    foreign key (category_id, center_id)
    references public.store_categories(id, center_id)
    on delete cascade,
  constraint store_category_fields_type_chk
    check (field_type in ('text', 'number', 'select', 'radio', 'checkbox', 'textarea', 'file')),
  constraint store_category_fields_price_driver_chk
    check (price_driver = false or field_type in ('select', 'radio')),
  unique (center_id, category_id, field_key)
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'store_category_fields_id_center_id_unique'
      and conrelid = 'public.store_category_fields'::regclass
  ) then
    alter table public.store_category_fields
      add constraint store_category_fields_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'store_category_fields_source_fk'
      and conrelid = 'public.store_category_fields'::regclass
  ) then
    alter table public.store_category_fields
      add constraint store_category_fields_source_fk
      foreign key (source_field_id, center_id)
      references public.store_category_fields(id, center_id)
      on delete set null;
  end if;
end;
$$;

create unique index if not exists store_category_fields_one_price_driver
  on public.store_category_fields (center_id, category_id)
  where price_driver = true and active = true;
create index if not exists store_category_fields_category_idx
  on public.store_category_fields (center_id, category_id, sort_order, label);

create table if not exists public.store_category_field_options (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  field_id uuid not null,
  option_key text not null,
  label text not null,
  default_selected boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_category_field_options_field_center_fk
    foreign key (field_id, center_id)
    references public.store_category_fields(id, center_id)
    on delete cascade,
  unique (center_id, field_id, option_key)
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'store_category_field_options_id_center_id_unique'
      and conrelid = 'public.store_category_field_options'::regclass
  ) then
    alter table public.store_category_field_options
      add constraint store_category_field_options_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create unique index if not exists store_category_field_options_one_default
  on public.store_category_field_options (center_id, field_id)
  where default_selected = true and active = true;
create index if not exists store_category_field_options_field_label_idx
  on public.store_category_field_options (center_id, field_id, lower(label));

create table if not exists public.store_products (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  category_id uuid not null,
  title text not null,
  slug text not null,
  reference text,
  barcode text,
  brand text,
  supplier_reference text,
  product_type text not null default 'physical',
  public_price numeric(12,2) not null default 0 check (public_price >= 0),
  supplier_price numeric(12,2) not null default 0 check (supplier_price >= 0),
  tax_rate numeric(5,2) not null default 21 check (tax_rate >= 0),
  short_description text not null default '',
  description text not null default '',
  status text not null default 'active',
  track_stock boolean not null default true,
  stock_on_hand numeric(12,2) not null default 0,
  min_stock_alert numeric(12,2) not null default 0 check (min_stock_alert >= 0),
  internal_location text,
  online_visible boolean not null default false,
  online_stock_policy text not null default 'same_stock',
  online_reserved_minimum numeric(12,2) not null default 0 check (online_reserved_minimum >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_products_category_center_fk
    foreign key (category_id, center_id)
    references public.store_categories(id, center_id)
    on delete restrict,
  constraint store_products_type_chk check (product_type in ('physical', 'service')),
  constraint store_products_status_chk check (status in ('active', 'draft', 'archived')),
  constraint store_products_online_stock_policy_chk
    check (online_stock_policy in ('same_stock', 'reserve_physical_minimum', 'separate_online_stock'))
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'store_products_id_center_id_unique'
      and conrelid = 'public.store_products'::regclass
  ) then
    alter table public.store_products
      add constraint store_products_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create unique index if not exists store_products_center_reference_unique
  on public.store_products (center_id, lower(reference))
  where reference is not null and active = true;
create index if not exists store_products_center_category_idx
  on public.store_products (center_id, category_id, status, title);
create index if not exists store_products_low_stock_idx
  on public.store_products (center_id, track_stock, stock_on_hand, min_stock_alert);

create table if not exists public.store_product_files (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  product_id uuid not null,
  file_name text not null,
  file_url text not null,
  file_type text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_product_files_product_center_fk
    foreign key (product_id, center_id)
    references public.store_products(id, center_id)
    on delete cascade
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'store_product_files_id_center_id_unique'
      and conrelid = 'public.store_product_files'::regclass
  ) then
    alter table public.store_product_files
      add constraint store_product_files_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create table if not exists public.store_product_field_values (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  product_id uuid not null,
  field_id uuid not null,
  option_id uuid,
  value_text text,
  value_number numeric(12,2),
  value_boolean boolean,
  file_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_product_field_values_product_center_fk
    foreign key (product_id, center_id)
    references public.store_products(id, center_id)
    on delete cascade,
  constraint store_product_field_values_field_center_fk
    foreign key (field_id, center_id)
    references public.store_category_fields(id, center_id)
    on delete restrict,
  constraint store_product_field_values_option_center_fk
    foreign key (option_id, center_id)
    references public.store_category_field_options(id, center_id)
    on delete set null,
  constraint store_product_field_values_file_center_fk
    foreign key (file_id, center_id)
    references public.store_product_files(id, center_id)
    on delete set null,
  unique (center_id, product_id, field_id)
);

create table if not exists public.store_product_field_option_prices (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  product_id uuid not null,
  field_id uuid not null,
  option_id uuid not null,
  price_amount numeric(12,2) not null check (price_amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_product_field_option_prices_product_center_fk
    foreign key (product_id, center_id)
    references public.store_products(id, center_id)
    on delete cascade,
  constraint store_product_field_option_prices_field_center_fk
    foreign key (field_id, center_id)
    references public.store_category_fields(id, center_id)
    on delete cascade,
  constraint store_product_field_option_prices_option_center_fk
    foreign key (option_id, center_id)
    references public.store_category_field_options(id, center_id)
    on delete cascade,
  unique (center_id, product_id, option_id)
);

create table if not exists public.store_product_media (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  product_id uuid not null,
  media_type text not null,
  title text not null default '',
  media_url text not null,
  youtube_code text,
  alt_text text not null default '',
  cover boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_product_media_product_center_fk
    foreign key (product_id, center_id)
    references public.store_products(id, center_id)
    on delete cascade,
  constraint store_product_media_type_chk check (media_type in ('image', 'youtube', 'video'))
);

create unique index if not exists store_product_media_one_cover
  on public.store_product_media (center_id, product_id)
  where cover = true;

create table if not exists public.store_stock_movements (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null,
  product_id uuid not null,
  movement_type text not null,
  quantity_delta numeric(12,2) not null,
  unit_cost numeric(12,2),
  reason text not null default '',
  reference text,
  occurred_at date not null default current_date,
  created_by text,
  created_at timestamptz not null default now(),
  constraint store_stock_movements_product_center_fk
    foreign key (product_id, center_id)
    references public.store_products(id, center_id)
    on delete cascade,
  constraint store_stock_movements_type_chk
    check (movement_type in ('initial', 'purchase', 'sale', 'adjustment', 'return', 'loss', 'reservation', 'release'))
);

create index if not exists store_stock_movements_product_idx
  on public.store_stock_movements (center_id, product_id, occurred_at desc, created_at desc);

drop trigger if exists store_categories_set_updated_at on public.store_categories;
create trigger store_categories_set_updated_at before update on public.store_categories
for each row execute function public.set_updated_at();
drop trigger if exists store_category_fields_set_updated_at on public.store_category_fields;
create trigger store_category_fields_set_updated_at before update on public.store_category_fields
for each row execute function public.set_updated_at();
drop trigger if exists store_category_field_options_set_updated_at on public.store_category_field_options;
create trigger store_category_field_options_set_updated_at before update on public.store_category_field_options
for each row execute function public.set_updated_at();
drop trigger if exists store_products_set_updated_at on public.store_products;
create trigger store_products_set_updated_at before update on public.store_products
for each row execute function public.set_updated_at();
drop trigger if exists store_product_files_set_updated_at on public.store_product_files;
create trigger store_product_files_set_updated_at before update on public.store_product_files
for each row execute function public.set_updated_at();
drop trigger if exists store_product_field_values_set_updated_at on public.store_product_field_values;
create trigger store_product_field_values_set_updated_at before update on public.store_product_field_values
for each row execute function public.set_updated_at();
drop trigger if exists store_product_field_option_prices_set_updated_at on public.store_product_field_option_prices;
create trigger store_product_field_option_prices_set_updated_at before update on public.store_product_field_option_prices
for each row execute function public.set_updated_at();
drop trigger if exists store_product_media_set_updated_at on public.store_product_media;
create trigger store_product_media_set_updated_at before update on public.store_product_media
for each row execute function public.set_updated_at();

alter table public.default_store_categories enable row level security;
alter table public.default_store_category_fields enable row level security;
alter table public.default_store_category_field_options enable row level security;
alter table public.store_categories enable row level security;
alter table public.store_category_fields enable row level security;
alter table public.store_category_field_options enable row level security;
alter table public.store_products enable row level security;
alter table public.store_product_files enable row level security;
alter table public.store_product_field_values enable row level security;
alter table public.store_product_field_option_prices enable row level security;
alter table public.store_product_media enable row level security;
alter table public.store_stock_movements enable row level security;

grant select, insert, update, delete on public.default_store_categories to service_role;
grant select, insert, update, delete on public.default_store_category_fields to service_role;
grant select, insert, update, delete on public.default_store_category_field_options to service_role;
grant select, insert, update, delete on public.store_categories to service_role;
grant select, insert, update, delete on public.store_category_fields to service_role;
grant select, insert, update, delete on public.store_category_field_options to service_role;
grant select, insert, update, delete on public.store_products to service_role;
grant select, insert, update, delete on public.store_product_files to service_role;
grant select, insert, update, delete on public.store_product_field_values to service_role;
grant select, insert, update, delete on public.store_product_field_option_prices to service_role;
grant select, insert, update, delete on public.store_product_media to service_role;
grant select, insert, update, delete on public.store_stock_movements to service_role;

insert into public.default_store_categories (locale, category_key, parent_key, name, sort_order) values
  ('es', 'diving', null, 'Buceo', 10),
  ('es', 'masks', 'diving', 'Máscaras', 10),
  ('es', 'snorkels', 'diving', 'Tubos', 20),
  ('es', 'fins', 'diving', 'Aletas', 30),
  ('es', 'wetsuits', 'diving', 'Trajes húmedos', 40),
  ('es', 'dry_suits', 'diving', 'Trajes secos', 50),
  ('es', 'thermal_accessories', 'diving', 'Escarpines, guantes y capuchas', 60),
  ('es', 'bcds', 'diving', 'Chalecos / BCD', 70),
  ('es', 'regulators', 'diving', 'Reguladores', 80),
  ('es', 'octopus_gauges_consoles', 'diving', 'Octopus, manómetros y consolas', 90),
  ('es', 'computers_instruments', 'diving', 'Ordenadores e instrumentos', 100),
  ('es', 'tanks_valves', 'diving', 'Botellas y grifería', 110),
  ('es', 'weights_belts', 'diving', 'Lastre y cinturones', 120),
  ('es', 'snorkeling', null, 'Snorkel', 20),
  ('es', 'snorkeling_sets', 'snorkeling', 'Sets', 10),
  ('es', 'snorkeling_masks', 'snorkeling', 'Máscaras', 20),
  ('es', 'snorkeling_snorkels', 'snorkeling', 'Tubos', 30),
  ('es', 'snorkeling_fins', 'snorkeling', 'Aletas', 40),
  ('es', 'snorkeling_vests', 'snorkeling', 'Chalecos snorkel', 50),
  ('es', 'freediving_spearfishing', null, 'Apnea y pesca submarina', 30),
  ('es', 'freediving_masks', 'freediving_spearfishing', 'Máscaras de apnea', 10),
  ('es', 'long_fins', 'freediving_spearfishing', 'Aletas largas', 20),
  ('es', 'spearguns', 'freediving_spearfishing', 'Fusiles', 30),
  ('es', 'buoys', 'freediving_spearfishing', 'Boyas', 40),
  ('es', 'knives_accessories', 'freediving_spearfishing', 'Cuchillos y accesorios', 50),
  ('es', 'underwater_photo_video', null, 'Foto y vídeo submarino', 40),
  ('es', 'cameras', 'underwater_photo_video', 'Cámaras', 10),
  ('es', 'housings', 'underwater_photo_video', 'Carcasas', 20),
  ('es', 'photo_lighting', 'underwater_photo_video', 'Iluminación', 30),
  ('es', 'arms_trays_accessories', 'underwater_photo_video', 'Brazos, bandejas y accesorios', 40),
  ('es', 'lighting', null, 'Iluminación', 50),
  ('es', 'primary_lights', 'lighting', 'Focos principales', 10),
  ('es', 'backup_lights', 'lighting', 'Linternas backup', 20),
  ('es', 'batteries_chargers', 'lighting', 'Baterías y cargadores', 30),
  ('es', 'safety_signaling', null, 'Seguridad y señalización', 60),
  ('es', 'smbs', 'safety_signaling', 'Boyas SMB', 10),
  ('es', 'reels_spools', 'safety_signaling', 'Carretes y spools', 20),
  ('es', 'whistles_mirrors', 'safety_signaling', 'Silbatos y espejos', 30),
  ('es', 'first_aid', 'safety_signaling', 'Primeros auxilios', 40),
  ('es', 'bags_transport', null, 'Bolsas y transporte', 70),
  ('es', 'gear_bags', 'bags_transport', 'Bolsas de equipo', 10),
  ('es', 'regulator_bags', 'bags_transport', 'Bolsas de regulador', 20),
  ('es', 'dry_boxes', 'bags_transport', 'Cajas estancas', 30),
  ('es', 'apparel_accessories', null, 'Ropa y accesorios', 80),
  ('es', 'tshirts', 'apparel_accessories', 'Camisetas', 10),
  ('es', 'caps', 'apparel_accessories', 'Gorras', 20),
  ('es', 'gifts_books', 'apparel_accessories', 'Regalos y libros', 30),
  ('es', 'center_services', null, 'Servicios del centro', 90),
  ('es', 'tank_fills', 'center_services', 'Carga de botellas', 10),
  ('es', 'equipment_rental', 'center_services', 'Alquiler de material', 20),
  ('es', 'regulator_service', 'center_services', 'Revisión de regulador', 30),
  ('es', 'bcd_service', 'center_services', 'Revisión de BCD', 40),
  ('es', 'computer_battery_service', 'center_services', 'Cambio de pila de ordenador', 50),
  ('es', 'insurance', 'center_services', 'Seguros', 60),
  ('es', 'packs', null, 'Packs', 100),
  ('es', 'mask_snorkel_fins_pack', 'packs', 'Pack máscara, tubo y aletas', 10),
  ('es', 'regulator_pack', 'packs', 'Pack regulador', 20),
  ('es', 'full_diving_pack', 'packs', 'Pack equipo completo', 30)
on conflict (locale, category_key) do update set
  parent_key = excluded.parent_key,
  name = excluded.name,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.default_store_category_fields (locale, category_key, field_key, label, field_type, required, unit, price_driver, sort_order) values
  ('es', 'masks', 'lens_type', 'Tipo de lente', 'select', false, null, false, 10),
  ('es', 'masks', 'low_volume', 'Volumen bajo', 'checkbox', false, null, false, 20),
  ('es', 'masks', 'prescription_compatible', 'Compatible con lentes graduadas', 'checkbox', false, null, false, 30),
  ('es', 'masks', 'color', 'Color', 'text', false, null, false, 40),
  ('es', 'fins', 'foot_pocket_type', 'Tipo de calzante', 'select', false, null, false, 10),
  ('es', 'fins', 'size', 'Talla', 'select', false, null, true, 20),
  ('es', 'fins', 'blade_material', 'Material de pala', 'text', false, null, false, 30),
  ('es', 'fins', 'color', 'Color', 'text', false, null, false, 40),
  ('es', 'wetsuits', 'thickness', 'Grosor', 'number', false, 'mm', false, 10),
  ('es', 'wetsuits', 'size', 'Talla', 'select', false, null, true, 20),
  ('es', 'wetsuits', 'zipper_type', 'Tipo de cremallera', 'select', false, null, false, 30),
  ('es', 'wetsuits', 'fit', 'Patrón', 'select', false, null, false, 40),
  ('es', 'dry_suits', 'material', 'Material', 'select', false, null, false, 10),
  ('es', 'dry_suits', 'seal_type', 'Tipo de manguito', 'select', false, null, false, 20),
  ('es', 'dry_suits', 'boot_type', 'Tipo de bota', 'select', false, null, false, 30),
  ('es', 'dry_suits', 'size', 'Talla', 'select', false, null, true, 40),
  ('es', 'bcds', 'style', 'Tipo', 'select', false, null, false, 10),
  ('es', 'bcds', 'size', 'Talla', 'select', false, null, true, 20),
  ('es', 'bcds', 'integrated_weights', 'Lastre integrado', 'checkbox', false, null, false, 30),
  ('es', 'bcds', 'lift_capacity', 'Capacidad de elevación', 'number', false, 'kg', false, 40),
  ('es', 'regulators', 'connection', 'Conexión', 'radio', false, null, true, 10),
  ('es', 'regulators', 'cold_water', 'Aguas frías', 'checkbox', false, null, false, 20),
  ('es', 'regulators', 'balanced', 'Compensado', 'checkbox', false, null, false, 30),
  ('es', 'regulators', 'nitrox_compatible', 'Nitrox compatible', 'checkbox', false, null, false, 40),
  ('es', 'computers_instruments', 'format', 'Formato', 'select', false, null, false, 10),
  ('es', 'computers_instruments', 'air_integration', 'Integración de aire', 'checkbox', false, null, false, 20),
  ('es', 'computers_instruments', 'compass', 'Brújula', 'checkbox', false, null, false, 30),
  ('es', 'computers_instruments', 'gas_modes', 'Modos de gas', 'text', false, null, false, 40),
  ('es', 'tanks_valves', 'capacity_liters', 'Capacidad', 'number', false, 'l', false, 10),
  ('es', 'tanks_valves', 'material', 'Material', 'select', false, null, false, 20),
  ('es', 'tanks_valves', 'working_pressure', 'Presión de trabajo', 'number', false, 'bar', false, 30),
  ('es', 'tanks_valves', 'valve_type', 'Tipo de grifería', 'select', false, null, false, 40),
  ('es', 'center_services', 'requires_booking', 'Requiere reserva', 'checkbox', false, null, false, 10),
  ('es', 'center_services', 'estimated_duration', 'Duración estimada', 'text', false, null, false, 20),
  ('es', 'center_services', 'internal_notes', 'Observaciones internas', 'textarea', false, null, false, 30)
on conflict (locale, category_key, field_key) do update set
  label = excluded.label,
  field_type = excluded.field_type,
  required = excluded.required,
  unit = excluded.unit,
  price_driver = excluded.price_driver,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.default_store_category_field_options (locale, category_key, field_key, option_key, label, default_selected) values
  ('es', 'masks', 'lens_type', 'single', 'Cristal simple', true),
  ('es', 'masks', 'lens_type', 'dual', 'Cristal doble', false),
  ('es', 'fins', 'foot_pocket_type', 'open_heel', 'Calzante abierto', true),
  ('es', 'fins', 'foot_pocket_type', 'full_foot', 'Calzante cerrado', false),
  ('es', 'fins', 'size', 'xs', 'XS', false),
  ('es', 'fins', 'size', 's', 'S', false),
  ('es', 'fins', 'size', 'm', 'M', true),
  ('es', 'fins', 'size', 'l', 'L', false),
  ('es', 'fins', 'size', 'xl', 'XL', false),
  ('es', 'wetsuits', 'size', 'xs', 'XS', false),
  ('es', 'wetsuits', 'size', 's', 'S', false),
  ('es', 'wetsuits', 'size', 'm', 'M', true),
  ('es', 'wetsuits', 'size', 'l', 'L', false),
  ('es', 'wetsuits', 'size', 'xl', 'XL', false),
  ('es', 'wetsuits', 'zipper_type', 'back', 'Espalda', true),
  ('es', 'wetsuits', 'zipper_type', 'front', 'Frontal', false),
  ('es', 'wetsuits', 'fit', 'men', 'Hombre', false),
  ('es', 'wetsuits', 'fit', 'women', 'Mujer', false),
  ('es', 'wetsuits', 'fit', 'unisex', 'Unisex', true),
  ('es', 'dry_suits', 'material', 'neoprene', 'Neopreno', true),
  ('es', 'dry_suits', 'material', 'trilaminate', 'Trilaminado', false),
  ('es', 'dry_suits', 'seal_type', 'latex', 'Látex', true),
  ('es', 'dry_suits', 'seal_type', 'silicone', 'Silicona', false),
  ('es', 'dry_suits', 'seal_type', 'neoprene', 'Neopreno', false),
  ('es', 'dry_suits', 'boot_type', 'integrated', 'Integrada', true),
  ('es', 'dry_suits', 'boot_type', 'sock', 'Calcetín', false),
  ('es', 'dry_suits', 'size', 's', 'S', false),
  ('es', 'dry_suits', 'size', 'm', 'M', true),
  ('es', 'dry_suits', 'size', 'l', 'L', false),
  ('es', 'dry_suits', 'size', 'xl', 'XL', false),
  ('es', 'bcds', 'style', 'jacket', 'Jacket', true),
  ('es', 'bcds', 'style', 'back_inflate', 'Back inflate', false),
  ('es', 'bcds', 'style', 'wing', 'Ala', false),
  ('es', 'bcds', 'size', 'xs', 'XS', false),
  ('es', 'bcds', 'size', 's', 'S', false),
  ('es', 'bcds', 'size', 'm', 'M', true),
  ('es', 'bcds', 'size', 'l', 'L', false),
  ('es', 'bcds', 'size', 'xl', 'XL', false),
  ('es', 'regulators', 'connection', 'din', 'DIN', true),
  ('es', 'regulators', 'connection', 'int', 'INT', false),
  ('es', 'computers_instruments', 'format', 'wrist', 'Muñeca', true),
  ('es', 'computers_instruments', 'format', 'console', 'Consola', false),
  ('es', 'tanks_valves', 'material', 'steel', 'Acero', true),
  ('es', 'tanks_valves', 'material', 'aluminum', 'Aluminio', false),
  ('es', 'tanks_valves', 'valve_type', 'din', 'DIN', true),
  ('es', 'tanks_valves', 'valve_type', 'int', 'INT', false)
on conflict (locale, category_key, field_key, option_key) do update set
  label = excluded.label,
  default_selected = excluded.default_selected,
  active = excluded.active;

create extension if not exists unaccent with schema public;

create or replace function public.slugify_divey(p_value text)
returns text
language sql
immutable
as $$
  select trim(both '-' from regexp_replace(lower(unaccent(coalesce(p_value, ''))), '[^a-z0-9]+', '-', 'g'));
$$;

create or replace function public.seed_store_defaults_for_center(
  p_center_id uuid,
  p_locale text default 'es'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_locale text := coalesce(nullif(trim(p_locale), ''), 'es');
  v_categories_locale text;
  v_category record;
  v_parent_id uuid;
  v_category_id uuid;
  v_parent_path text;
  v_field record;
  v_field_id uuid;
begin
  select case
    when exists (select 1 from public.default_store_categories where locale = v_locale) then v_locale
    else 'es'
  end into v_categories_locale;

  for v_category in
    select *
    from public.default_store_categories
    where locale = v_categories_locale
      and active = true
    order by case when parent_key is null then 0 else 1 end, sort_order, name
  loop
    v_parent_id := null;
    v_parent_path := '';

    if v_category.parent_key is not null then
      select id, path into v_parent_id, v_parent_path
      from public.store_categories
      where center_id = p_center_id
        and category_key = v_category.parent_key
      limit 1;
    end if;

    insert into public.store_categories (
      center_id,
      parent_id,
      category_key,
      name,
      slug,
      description,
      path,
      sort_order,
      active
    )
    values (
      p_center_id,
      v_parent_id,
      v_category.category_key,
      v_category.name,
      public.slugify_divey(v_category.name),
      v_category.description,
      concat_ws('/', nullif(v_parent_path, ''), public.slugify_divey(v_category.name)),
      v_category.sort_order,
      true
    )
    on conflict (center_id, category_key) where category_key is not null do update set
      parent_id = excluded.parent_id,
      name = excluded.name,
      slug = excluded.slug,
      description = excluded.description,
      path = excluded.path,
      sort_order = excluded.sort_order,
      active = excluded.active
    returning id into v_category_id;

    for v_field in
      select *
      from public.default_store_category_fields
      where locale = v_categories_locale
        and category_key = v_category.category_key
        and active = true
      order by sort_order, label
    loop
      insert into public.store_category_fields (
        center_id,
        category_id,
        field_key,
        label,
        field_type,
        required,
        help_text,
        placeholder,
        unit,
        default_value,
        price_driver,
        sort_order,
        active
      )
      values (
        p_center_id,
        v_category_id,
        v_field.field_key,
        v_field.label,
        v_field.field_type,
        v_field.required,
        v_field.help_text,
        v_field.placeholder,
        v_field.unit,
        v_field.default_value,
        v_field.price_driver,
        v_field.sort_order,
        true
      )
      on conflict (center_id, category_id, field_key) do update set
        label = excluded.label,
        field_type = excluded.field_type,
        required = excluded.required,
        help_text = excluded.help_text,
        placeholder = excluded.placeholder,
        unit = excluded.unit,
        default_value = excluded.default_value,
        price_driver = excluded.price_driver,
        sort_order = excluded.sort_order,
        active = excluded.active
      returning id into v_field_id;

      insert into public.store_category_field_options (
        center_id,
        field_id,
        option_key,
        label,
        default_selected,
        active
      )
      select
        p_center_id,
        v_field_id,
        option_key,
        label,
        default_selected,
        active
      from public.default_store_category_field_options
      where locale = v_categories_locale
        and category_key = v_category.category_key
        and field_key = v_field.field_key
        and active = true
      on conflict (center_id, field_id, option_key) do update set
        label = excluded.label,
        default_selected = excluded.default_selected,
        active = excluded.active;
    end loop;
  end loop;
end;
$$;

grant execute on function public.seed_store_defaults_for_center(uuid, text) to service_role;

select public.seed_store_defaults_for_center(id, locale)
from public.centers;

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

  perform public.seed_store_defaults_for_center(v_center_id, v_locale);

  return v_center_id;
end;
$$;

grant execute on function public.create_center_with_default_roles(text, text) to service_role;
