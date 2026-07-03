create table if not exists public.default_experience_types (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  experience_key text not null,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, experience_key)
);

create table if not exists public.experience_types (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  experience_key text,
  name text not null,
  description text not null default '',
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'experience_types_id_center_id_unique'
      and conrelid = 'public.experience_types'::regclass
  ) then
    alter table public.experience_types
      add constraint experience_types_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create unique index if not exists experience_types_center_key_unique
  on public.experience_types (center_id, experience_key)
  where experience_key is not null;
create index if not exists experience_types_center_active_idx
  on public.experience_types (center_id, active);

create table if not exists public.default_document_templates (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  template_key text not null,
  name text not null,
  document_type_key text not null,
  description text not null default '',
  body_template text not null default '',
  requires_questions boolean not null default false,
  validity_months integer,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, template_key)
);

create table if not exists public.default_document_questions (
  id uuid primary key default gen_random_uuid(),
  locale text not null,
  template_key text not null,
  question_key text not null,
  question_text text not null,
  question_type text not null,
  help_text text not null default '',
  options jsonb not null default '[]'::jsonb,
  requires_review_on jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  required boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (locale, template_key, question_key),
  constraint default_document_questions_type_chk
    check (question_type in ('yes_no', 'text', 'textarea', 'date', 'number', 'select', 'checkbox'))
);

create table if not exists public.document_templates (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  template_key text,
  name text not null,
  document_type_key text not null,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'document_templates_id_center_id_unique'
      and conrelid = 'public.document_templates'::regclass
  ) then
    alter table public.document_templates
      add constraint document_templates_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create unique index if not exists document_templates_center_key_unique
  on public.document_templates (center_id, template_key)
  where template_key is not null;
create index if not exists document_templates_center_active_idx
  on public.document_templates (center_id, active);

create table if not exists public.document_template_versions (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  template_id uuid not null,
  version_number integer not null default 1,
  body_template text not null default '',
  requires_questions boolean not null default false,
  validity_months integer,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint document_template_versions_template_center_fk
    foreign key (template_id, center_id)
    references public.document_templates(id, center_id)
    on delete cascade,
  unique (center_id, template_id, version_number)
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'document_template_versions_id_center_id_unique'
      and conrelid = 'public.document_template_versions'::regclass
  ) then
    alter table public.document_template_versions
      add constraint document_template_versions_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create index if not exists document_template_versions_template_idx
  on public.document_template_versions (center_id, template_id);

create table if not exists public.document_questions (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  template_version_id uuid not null,
  question_key text not null,
  question_text text not null,
  question_type text not null,
  help_text text not null default '',
  options jsonb not null default '[]'::jsonb,
  requires_review_on jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  required boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint document_questions_template_version_center_fk
    foreign key (template_version_id, center_id)
    references public.document_template_versions(id, center_id)
    on delete cascade,
  constraint document_questions_type_chk
    check (question_type in ('yes_no', 'text', 'textarea', 'date', 'number', 'select', 'checkbox')),
  unique (center_id, template_version_id, question_key)
);

create index if not exists document_questions_version_idx
  on public.document_questions (center_id, template_version_id, sort_order);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'document_questions_id_center_id_unique'
      and conrelid = 'public.document_questions'::regclass
  ) then
    alter table public.document_questions
      add constraint document_questions_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create table if not exists public.experience_document_requirements (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  experience_type_id uuid not null,
  template_id uuid not null,
  required boolean not null default true,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experience_document_requirements_experience_center_fk
    foreign key (experience_type_id, center_id)
    references public.experience_types(id, center_id)
    on delete cascade,
  constraint experience_document_requirements_template_center_fk
    foreign key (template_id, center_id)
    references public.document_templates(id, center_id)
    on delete cascade,
  unique (center_id, experience_type_id, template_id)
);

create index if not exists experience_document_requirements_experience_idx
  on public.experience_document_requirements (center_id, experience_type_id, sort_order);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  first_name text not null,
  last_name text,
  document_type text not null default 'dni',
  document_number text,
  birth_date date,
  nationality text,
  preferred_locale text not null default 'es',
  phone text,
  email text,
  address text,
  city text,
  province text,
  country text,
  postal_code text,
  avatar_url text,
  certification_agency text,
  certification_level text,
  logged_dives integer,
  last_dive_at date,
  insurance_provider text,
  insurance_number text,
  wetsuit_size text,
  bcd_size text,
  boot_size text,
  fin_size text,
  usual_weight_kg numeric(6,2),
  emergency_contact_name text,
  emergency_contact_phone text,
  marketing_consent boolean not null default false,
  marketing_consent_at timestamptz,
  status text not null default 'active',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customers_status_chk check (status in ('active', 'archived', 'review_required'))
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'customers_id_center_id_unique'
      and conrelid = 'public.customers'::regclass
  ) then
    alter table public.customers
      add constraint customers_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create unique index if not exists customers_center_document_unique
  on public.customers (center_id, lower(coalesce(document_number, '')))
  where document_number is not null and document_number <> '';
create index if not exists customers_center_name_idx
  on public.customers (center_id, first_name, last_name);
create index if not exists customers_center_email_idx
  on public.customers (center_id, lower(email))
  where email is not null;
create index if not exists customers_center_phone_idx
  on public.customers (center_id, phone)
  where phone is not null;
create index if not exists customers_center_status_idx
  on public.customers (center_id, status);

create table if not exists public.customer_certifications (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  agency text not null,
  level text not null,
  certification_number text,
  issued_at date,
  expires_at date,
  file_url text,
  verified boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_certifications_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade
);

create table if not exists public.customer_insurance_policies (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  provider text not null,
  policy_number text,
  expires_at date,
  file_url text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_insurance_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade
);

create table if not exists public.customer_checkin_sessions (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid,
  experience_type_id uuid,
  token text not null unique default encode(gen_random_bytes(18), 'hex'),
  first_visit boolean,
  otp_channel text not null default 'sms',
  phone text,
  email text,
  selfie_url text,
  status text not null default 'draft',
  started_at timestamptz,
  completed_at timestamptz,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_checkins_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade,
  constraint customer_checkins_experience_center_fk
    foreign key (experience_type_id, center_id)
    references public.experience_types(id, center_id)
    on delete restrict,
  constraint customer_checkins_channel_chk check (otp_channel in ('sms', 'email')),
  constraint customer_checkins_status_chk check (status in ('draft', 'in_progress', 'completed', 'expired'))
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'customer_checkin_sessions_id_center_id_unique'
      and conrelid = 'public.customer_checkin_sessions'::regclass
  ) then
    alter table public.customer_checkin_sessions
      add constraint customer_checkin_sessions_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create index if not exists customer_checkins_center_customer_idx
  on public.customer_checkin_sessions (center_id, customer_id, created_at desc);
create index if not exists customer_checkins_center_experience_idx
  on public.customer_checkin_sessions (center_id, experience_type_id);

create table if not exists public.document_instances (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  checkin_session_id uuid,
  template_id uuid not null,
  template_version_id uuid not null,
  status text not null default 'pending',
  required boolean not null default true,
  signed_at timestamptz,
  expires_at date,
  pdf_url text,
  pdf_hash text,
  review_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint document_instances_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade,
  constraint document_instances_checkin_center_fk
    foreign key (checkin_session_id, center_id)
    references public.customer_checkin_sessions(id, center_id)
    on delete cascade,
  constraint document_instances_template_center_fk
    foreign key (template_id, center_id)
    references public.document_templates(id, center_id)
    on delete restrict,
  constraint document_instances_template_version_center_fk
    foreign key (template_version_id, center_id)
    references public.document_template_versions(id, center_id)
    on delete restrict,
  constraint document_instances_status_chk
    check (status in ('pending', 'in_progress', 'signed', 'needs_review', 'expired'))
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'document_instances_id_center_id_unique'
      and conrelid = 'public.document_instances'::regclass
  ) then
    alter table public.document_instances
      add constraint document_instances_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create index if not exists document_instances_customer_idx
  on public.document_instances (center_id, customer_id, created_at desc);
create index if not exists document_instances_checkin_idx
  on public.document_instances (center_id, checkin_session_id, created_at);

create table if not exists public.document_answers (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  document_instance_id uuid not null,
  question_id uuid not null,
  answer_value jsonb not null default 'null'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint document_answers_instance_center_fk
    foreign key (document_instance_id, center_id)
    references public.document_instances(id, center_id)
    on delete cascade,
  constraint document_answers_question_center_fk
    foreign key (question_id, center_id)
    references public.document_questions(id, center_id)
    on delete restrict,
  unique (center_id, document_instance_id, question_id)
);

create index if not exists document_answers_instance_idx
  on public.document_answers (center_id, document_instance_id);

create table if not exists public.document_signatures (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  document_instance_id uuid not null,
  otp_channel text not null,
  otp_destination text not null,
  otp_destination_masked text not null,
  otp_code_hash text not null,
  provider_name text not null default 'local-simulator',
  provider_message_id text,
  provider_delivery_id text,
  sent_at timestamptz,
  delivered_at timestamptz,
  verified_at timestamptz,
  signed_at timestamptz,
  signature_name text not null default '',
  signature_data_url text,
  ip_address text,
  user_agent text,
  pdf_hash text,
  visible_stamp text not null default '',
  created_at timestamptz not null default now(),
  constraint document_signatures_instance_center_fk
    foreign key (document_instance_id, center_id)
    references public.document_instances(id, center_id)
    on delete cascade,
  constraint document_signatures_channel_chk check (otp_channel in ('sms', 'email'))
);

create index if not exists document_signatures_instance_idx
  on public.document_signatures (center_id, document_instance_id);

create table if not exists public.document_delivery_events (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  document_instance_id uuid,
  checkin_session_id uuid,
  event_type text not null,
  channel text not null,
  destination_masked text not null,
  provider_name text not null default 'local-simulator',
  provider_message_id text,
  provider_delivery_id text,
  status text not null default 'sent',
  occurred_at timestamptz not null default now(),
  payload jsonb not null default '{}'::jsonb,
  constraint document_delivery_instance_center_fk
    foreign key (document_instance_id, center_id)
    references public.document_instances(id, center_id)
    on delete cascade,
  constraint document_delivery_checkin_center_fk
    foreign key (checkin_session_id, center_id)
    references public.customer_checkin_sessions(id, center_id)
    on delete cascade
);

create index if not exists document_delivery_events_document_idx
  on public.document_delivery_events (center_id, document_instance_id, occurred_at desc);
create index if not exists document_delivery_events_checkin_idx
  on public.document_delivery_events (center_id, checkin_session_id, occurred_at desc);

create table if not exists public.document_audit_events (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  document_instance_id uuid,
  checkin_session_id uuid,
  customer_id uuid,
  event_type text not null,
  actor_type text not null default 'customer',
  ip_address text,
  user_agent text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  constraint document_audit_instance_center_fk
    foreign key (document_instance_id, center_id)
    references public.document_instances(id, center_id)
    on delete cascade,
  constraint document_audit_checkin_center_fk
    foreign key (checkin_session_id, center_id)
    references public.customer_checkin_sessions(id, center_id)
    on delete cascade,
  constraint document_audit_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade
);

create index if not exists document_audit_events_customer_idx
  on public.document_audit_events (center_id, customer_id, occurred_at desc);
create index if not exists document_audit_events_document_idx
  on public.document_audit_events (center_id, document_instance_id, occurred_at desc);

create table if not exists public.customer_dive_pass_purchases (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  dive_pass_id uuid,
  name text not null,
  purchased_at date not null default current_date,
  total_dives integer not null default 0,
  remaining_dives integer not null default 0,
  price_amount numeric(10,2) not null default 0,
  status text not null default 'active',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_dive_pass_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade,
  constraint customer_dive_pass_pass_center_fk
    foreign key (dive_pass_id, center_id)
    references public.dive_passes(id, center_id)
    on delete restrict,
  constraint customer_dive_pass_status_chk check (status in ('active', 'used', 'expired', 'cancelled'))
);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'customer_dive_pass_purchases_id_center_id_unique'
      and conrelid = 'public.customer_dive_pass_purchases'::regclass
  ) then
    alter table public.customer_dive_pass_purchases
      add constraint customer_dive_pass_purchases_id_center_id_unique unique (id, center_id);
  end if;
end;
$$;

create table if not exists public.customer_dive_pass_purchase_addons (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_dive_pass_purchase_id uuid not null,
  addon_name text not null,
  price_amount numeric(10,2) not null default 0,
  created_at timestamptz not null default now(),
  constraint customer_dive_pass_addons_purchase_center_fk
    foreign key (customer_dive_pass_purchase_id, center_id)
    references public.customer_dive_pass_purchases(id, center_id)
    on delete cascade
);

create table if not exists public.customer_dive_pass_usages (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  customer_dive_pass_purchase_id uuid not null,
  used_at date not null default current_date,
  dives_used integer not null default 1,
  agenda_item_id uuid,
  notes text not null default '',
  created_at timestamptz not null default now(),
  constraint customer_dive_pass_usages_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade,
  constraint customer_dive_pass_usages_purchase_center_fk
    foreign key (customer_dive_pass_purchase_id, center_id)
    references public.customer_dive_pass_purchases(id, center_id)
    on delete cascade
);

create table if not exists public.customer_dive_logs (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  dived_at date not null,
  site_name text not null,
  experience_name text,
  linked_dive_pass_purchase_id uuid,
  depth_m numeric(5,2),
  duration_min integer,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_dive_logs_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade,
  constraint customer_dive_logs_pass_center_fk
    foreign key (linked_dive_pass_purchase_id, center_id)
    references public.customer_dive_pass_purchases(id, center_id)
    on delete restrict
);

create table if not exists public.customer_rentals (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  rented_at date not null default current_date,
  item_name text not null,
  quantity integer not null default 1,
  returned_at date,
  price_amount numeric(10,2) not null default 0,
  status text not null default 'open',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_rentals_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade,
  constraint customer_rentals_status_chk check (status in ('open', 'returned', 'charged', 'cancelled'))
);

create table if not exists public.customer_pending_items (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  item_type text not null default 'service',
  description text not null,
  occurred_at date not null default current_date,
  quantity numeric(10,2) not null default 1,
  amount numeric(10,2) not null default 0,
  status text not null default 'pending',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_pending_items_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade,
  constraint customer_pending_items_status_chk check (status in ('pending', 'paid', 'cancelled'))
);

create table if not exists public.customer_notes (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  note text not null,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_notes_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade
);

create table if not exists public.customer_files (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  customer_id uuid not null,
  file_name text not null,
  file_url text not null,
  file_type text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_files_customer_center_fk
    foreign key (customer_id, center_id)
    references public.customers(id, center_id)
    on delete cascade
);

create index if not exists customer_certifications_customer_idx on public.customer_certifications (center_id, customer_id);
create index if not exists customer_insurance_customer_idx on public.customer_insurance_policies (center_id, customer_id);
create index if not exists customer_dive_pass_purchases_customer_idx on public.customer_dive_pass_purchases (center_id, customer_id);
create index if not exists customer_dive_pass_usages_customer_idx on public.customer_dive_pass_usages (center_id, customer_id);
create index if not exists customer_dive_logs_customer_idx on public.customer_dive_logs (center_id, customer_id, dived_at desc);
create index if not exists customer_rentals_customer_idx on public.customer_rentals (center_id, customer_id, rented_at desc);
create index if not exists customer_pending_items_customer_idx on public.customer_pending_items (center_id, customer_id, status);
create index if not exists customer_notes_customer_idx on public.customer_notes (center_id, customer_id, created_at desc);
create index if not exists customer_files_customer_idx on public.customer_files (center_id, customer_id, created_at desc);

drop trigger if exists experience_types_set_updated_at on public.experience_types;
create trigger experience_types_set_updated_at before update on public.experience_types
for each row execute function public.set_updated_at();
drop trigger if exists document_templates_set_updated_at on public.document_templates;
create trigger document_templates_set_updated_at before update on public.document_templates
for each row execute function public.set_updated_at();
drop trigger if exists experience_document_requirements_set_updated_at on public.experience_document_requirements;
create trigger experience_document_requirements_set_updated_at before update on public.experience_document_requirements
for each row execute function public.set_updated_at();
drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at before update on public.customers
for each row execute function public.set_updated_at();
drop trigger if exists customer_certifications_set_updated_at on public.customer_certifications;
create trigger customer_certifications_set_updated_at before update on public.customer_certifications
for each row execute function public.set_updated_at();
drop trigger if exists customer_checkin_sessions_set_updated_at on public.customer_checkin_sessions;
create trigger customer_checkin_sessions_set_updated_at before update on public.customer_checkin_sessions
for each row execute function public.set_updated_at();
drop trigger if exists document_instances_set_updated_at on public.document_instances;
create trigger document_instances_set_updated_at before update on public.document_instances
for each row execute function public.set_updated_at();
drop trigger if exists document_answers_set_updated_at on public.document_answers;
create trigger document_answers_set_updated_at before update on public.document_answers
for each row execute function public.set_updated_at();
drop trigger if exists customer_dive_pass_purchases_set_updated_at on public.customer_dive_pass_purchases;
create trigger customer_dive_pass_purchases_set_updated_at before update on public.customer_dive_pass_purchases
for each row execute function public.set_updated_at();
drop trigger if exists customer_dive_logs_set_updated_at on public.customer_dive_logs;
create trigger customer_dive_logs_set_updated_at before update on public.customer_dive_logs
for each row execute function public.set_updated_at();
drop trigger if exists customer_rentals_set_updated_at on public.customer_rentals;
create trigger customer_rentals_set_updated_at before update on public.customer_rentals
for each row execute function public.set_updated_at();
drop trigger if exists customer_pending_items_set_updated_at on public.customer_pending_items;
create trigger customer_pending_items_set_updated_at before update on public.customer_pending_items
for each row execute function public.set_updated_at();
drop trigger if exists customer_notes_set_updated_at on public.customer_notes;
create trigger customer_notes_set_updated_at before update on public.customer_notes
for each row execute function public.set_updated_at();
drop trigger if exists customer_files_set_updated_at on public.customer_files;
create trigger customer_files_set_updated_at before update on public.customer_files
for each row execute function public.set_updated_at();

alter table public.default_experience_types enable row level security;
alter table public.experience_types enable row level security;
alter table public.default_document_templates enable row level security;
alter table public.default_document_questions enable row level security;
alter table public.document_templates enable row level security;
alter table public.document_template_versions enable row level security;
alter table public.document_questions enable row level security;
alter table public.experience_document_requirements enable row level security;
alter table public.customers enable row level security;
alter table public.customer_certifications enable row level security;
alter table public.customer_insurance_policies enable row level security;
alter table public.customer_checkin_sessions enable row level security;
alter table public.document_instances enable row level security;
alter table public.document_answers enable row level security;
alter table public.document_signatures enable row level security;
alter table public.document_delivery_events enable row level security;
alter table public.document_audit_events enable row level security;
alter table public.customer_dive_pass_purchases enable row level security;
alter table public.customer_dive_pass_purchase_addons enable row level security;
alter table public.customer_dive_pass_usages enable row level security;
alter table public.customer_dive_logs enable row level security;
alter table public.customer_rentals enable row level security;
alter table public.customer_pending_items enable row level security;
alter table public.customer_notes enable row level security;
alter table public.customer_files enable row level security;

grant select, insert, update, delete on public.default_experience_types to service_role;
grant select, insert, update, delete on public.experience_types to service_role;
grant select, insert, update, delete on public.default_document_templates to service_role;
grant select, insert, update, delete on public.default_document_questions to service_role;
grant select, insert, update, delete on public.document_templates to service_role;
grant select, insert, update, delete on public.document_template_versions to service_role;
grant select, insert, update, delete on public.document_questions to service_role;
grant select, insert, update, delete on public.experience_document_requirements to service_role;
grant select, insert, update, delete on public.customers to service_role;
grant select, insert, update, delete on public.customer_certifications to service_role;
grant select, insert, update, delete on public.customer_insurance_policies to service_role;
grant select, insert, update, delete on public.customer_checkin_sessions to service_role;
grant select, insert, update, delete on public.document_instances to service_role;
grant select, insert, update, delete on public.document_answers to service_role;
grant select, insert, update, delete on public.document_signatures to service_role;
grant select, insert, update, delete on public.document_delivery_events to service_role;
grant select, insert, update, delete on public.document_audit_events to service_role;
grant select, insert, update, delete on public.customer_dive_pass_purchases to service_role;
grant select, insert, update, delete on public.customer_dive_pass_purchase_addons to service_role;
grant select, insert, update, delete on public.customer_dive_pass_usages to service_role;
grant select, insert, update, delete on public.customer_dive_logs to service_role;
grant select, insert, update, delete on public.customer_rentals to service_role;
grant select, insert, update, delete on public.customer_pending_items to service_role;
grant select, insert, update, delete on public.customer_notes to service_role;
grant select, insert, update, delete on public.customer_files to service_role;

insert into public.default_experience_types (locale, experience_key, name, description, sort_order, active) values
  ('es', 'discover_scuba', 'Bautismo de buceo', 'Primera experiencia de buceo con instructor.', 10, true),
  ('es', 'open_water_course', 'Curso Open Water Diver', 'Curso completo de iniciación al buceo autónomo.', 20, true),
  ('es', 'guided_dive', 'Inmersión guiada', 'Salida de buceo guiada para buceadores certificados.', 30, true),
  ('es', 'snorkel', 'Snorkel con guía', 'Actividad de snorkel guiada.', 40, true),
  ('es', 'kayak', 'Salida en kayak', 'Ruta guiada en kayak.', 50, true),
  ('es', 'paddle_surf', 'Paddle surf', 'Salida o alquiler de paddle surf.', 60, true),
  ('es', 'boat_trip', 'Ruta en barco', 'Salida recreativa en barco.', 70, true),
  ('en', 'discover_scuba', 'Discover scuba diving', 'First scuba experience with an instructor.', 10, true),
  ('en', 'open_water_course', 'Open Water Diver course', 'Entry-level scuba certification course.', 20, true),
  ('en', 'guided_dive', 'Guided dive', 'Guided dive for certified divers.', 30, true),
  ('en', 'snorkel', 'Guided snorkel', 'Guided snorkel activity.', 40, true),
  ('en', 'kayak', 'Kayak trip', 'Guided kayak route.', 50, true),
  ('en', 'paddle_surf', 'Paddle surf', 'Paddle surf activity or rental.', 60, true),
  ('en', 'boat_trip', 'Boat trip', 'Recreational boat trip.', 70, true)
on conflict (locale, experience_key) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.default_document_templates (
  locale,
  template_key,
  name,
  document_type_key,
  description,
  body_template,
  requires_questions,
  validity_months,
  sort_order,
  active
) values
  (
    'es',
    'gdpr',
    'Protección de datos',
    'gdpr',
    'Consentimiento de protección de datos y tratamiento de información del cliente.',
    'Yo, {{customer.first_name}} {{customer.last_name}}, con documento {{customer.document_number}}, autorizo a {{center.name}} a tratar mis datos para la gestión de actividades, documentación y comunicaciones necesarias del centro.',
    false,
    24,
    10,
    true
  ),
  (
    'es',
    'rstc_medical',
    'Cuestionario médico',
    'medical',
    'Cuestionario médico recreativo basado en preguntas sí/no para determinar si requiere revisión.',
    'Cuestionario médico cumplimentado por {{customer.first_name}} {{customer.last_name}} para participar en actividades de buceo.',
    true,
    12,
    20,
    true
  ),
  (
    'es',
    'liability_release',
    'Exención de responsabilidad',
    'liability',
    'Aceptación de riesgos y condiciones de la actividad.',
    'Declaro que he recibido información suficiente sobre la actividad contratada con {{center.name}} y acepto seguir las instrucciones del personal del centro.',
    false,
    12,
    30,
    true
  ),
  (
    'es',
    'minor_authorization',
    'Autorización de menores',
    'minor',
    'Autorización firmada por tutor legal para menores.',
    'Como tutor legal, autorizo la participación del menor en la actividad organizada por {{center.name}}.',
    false,
    12,
    40,
    true
  ),
  (
    'es',
    'equipment_rental',
    'Alquiler de material',
    'rental',
    'Condiciones de alquiler y devolución de material.',
    'Acepto recibir el material indicado en buen estado y devolverlo a {{center.name}} al finalizar la actividad.',
    false,
    6,
    50,
    true
  ),
  (
    'en',
    'gdpr',
    'Data protection',
    'gdpr',
    'Customer data processing consent.',
    'I, {{customer.first_name}} {{customer.last_name}}, with document {{customer.document_number}}, authorize {{center.name}} to process my data for activity management, documentation and required communications.',
    false,
    24,
    10,
    true
  ),
  (
    'en',
    'rstc_medical',
    'Medical questionnaire',
    'medical',
    'Recreational medical questionnaire based on yes/no screening questions.',
    'Medical questionnaire completed by {{customer.first_name}} {{customer.last_name}} before participating in scuba activities.',
    true,
    12,
    20,
    true
  ),
  (
    'en',
    'liability_release',
    'Liability release',
    'liability',
    'Risk acknowledgement and activity terms.',
    'I confirm I have received enough information about the activity booked with {{center.name}} and agree to follow staff instructions.',
    false,
    12,
    30,
    true
  )
on conflict (locale, template_key) do update set
  name = excluded.name,
  document_type_key = excluded.document_type_key,
  description = excluded.description,
  body_template = excluded.body_template,
  requires_questions = excluded.requires_questions,
  validity_months = excluded.validity_months,
  sort_order = excluded.sort_order,
  active = excluded.active;

insert into public.default_document_questions (
  locale,
  template_key,
  question_key,
  question_text,
  question_type,
  help_text,
  requires_review_on,
  sort_order,
  required,
  active
) values
  ('es', 'rstc_medical', 'heart', '¿Has tenido problemas cardíacos, dolor en el pecho, arritmias o cirugía cardíaca?', 'yes_no', '', '["yes"]'::jsonb, 10, true, true),
  ('es', 'rstc_medical', 'lungs', '¿Tienes asma, enfermedad pulmonar, dificultad respiratoria o neumotórax?', 'yes_no', '', '["yes"]'::jsonb, 20, true, true),
  ('es', 'rstc_medical', 'blackout', '¿Has tenido desmayos, convulsiones, epilepsia o pérdida de conocimiento?', 'yes_no', '', '["yes"]'::jsonb, 30, true, true),
  ('es', 'rstc_medical', 'medication', '¿Tomas medicación de forma habitual que pueda afectar a la actividad?', 'yes_no', '', '["yes"]'::jsonb, 40, true, true),
  ('es', 'rstc_medical', 'pregnancy', '¿Estás embarazada o crees que podrías estarlo?', 'yes_no', '', '["yes"]'::jsonb, 50, true, true),
  ('es', 'rstc_medical', 'details', 'Si has respondido sí a alguna pregunta, indica los detalles relevantes.', 'textarea', '', '[]'::jsonb, 60, false, true),
  ('en', 'rstc_medical', 'heart', 'Have you had heart problems, chest pain, arrhythmias or heart surgery?', 'yes_no', '', '["yes"]'::jsonb, 10, true, true),
  ('en', 'rstc_medical', 'lungs', 'Do you have asthma, lung disease, breathing difficulty or pneumothorax?', 'yes_no', '', '["yes"]'::jsonb, 20, true, true),
  ('en', 'rstc_medical', 'blackout', 'Have you had fainting, seizures, epilepsy or loss of consciousness?', 'yes_no', '', '["yes"]'::jsonb, 30, true, true),
  ('en', 'rstc_medical', 'medication', 'Do you regularly take medication that could affect the activity?', 'yes_no', '', '["yes"]'::jsonb, 40, true, true),
  ('en', 'rstc_medical', 'pregnancy', 'Are you pregnant or could you be pregnant?', 'yes_no', '', '["yes"]'::jsonb, 50, true, true),
  ('en', 'rstc_medical', 'details', 'If you answered yes to any question, provide relevant details.', 'textarea', '', '[]'::jsonb, 60, false, true)
on conflict (locale, template_key, question_key) do update set
  question_text = excluded.question_text,
  question_type = excluded.question_type,
  help_text = excluded.help_text,
  requires_review_on = excluded.requires_review_on,
  sort_order = excluded.sort_order,
  required = excluded.required,
  active = excluded.active;

create or replace function public.seed_customer_defaults_for_center(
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
  v_experience_locale text;
  v_document_locale text;
begin
  select case
    when exists (select 1 from public.default_experience_types where locale = v_locale) then v_locale
    else 'es'
  end into v_experience_locale;

  select case
    when exists (select 1 from public.default_document_templates where locale = v_locale) then v_locale
    else 'es'
  end into v_document_locale;

  insert into public.experience_types (
    center_id,
    experience_key,
    name,
    description,
    sort_order,
    active
  )
  select
    p_center_id,
    experience_key,
    name,
    description,
    sort_order,
    active
  from public.default_experience_types
  where locale = v_experience_locale
    and active = true
  on conflict do nothing;

  insert into public.document_templates (
    center_id,
    template_key,
    name,
    document_type_key,
    description,
    active
  )
  select
    p_center_id,
    template_key,
    name,
    document_type_key,
    description,
    active
  from public.default_document_templates
  where locale = v_document_locale
    and active = true
  on conflict do nothing;

  insert into public.document_template_versions (
    center_id,
    template_id,
    version_number,
    body_template,
    requires_questions,
    validity_months
  )
  select
    p_center_id,
    templates.id,
    1,
    defaults.body_template,
    defaults.requires_questions,
    defaults.validity_months
  from public.document_templates templates
  join public.default_document_templates defaults
    on defaults.template_key = templates.template_key
   and defaults.locale = v_document_locale
  where templates.center_id = p_center_id
  on conflict (center_id, template_id, version_number) do nothing;

  insert into public.document_questions (
    center_id,
    template_version_id,
    question_key,
    question_text,
    question_type,
    help_text,
    options,
    requires_review_on,
    sort_order,
    required,
    active
  )
  select
    p_center_id,
    versions.id,
    questions.question_key,
    questions.question_text,
    questions.question_type,
    questions.help_text,
    questions.options,
    questions.requires_review_on,
    questions.sort_order,
    questions.required,
    questions.active
  from public.document_templates templates
  join public.document_template_versions versions
    on versions.center_id = templates.center_id
   and versions.template_id = templates.id
   and versions.version_number = 1
  join public.default_document_questions questions
    on questions.template_key = templates.template_key
   and questions.locale = v_document_locale
  where templates.center_id = p_center_id
    and questions.active = true
  on conflict (center_id, template_version_id, question_key) do nothing;

  insert into public.experience_document_requirements (
    center_id,
    experience_type_id,
    template_id,
    required,
    sort_order,
    active
  )
  select
    p_center_id,
    experiences.id,
    templates.id,
    true,
    case templates.template_key
      when 'gdpr' then 10
      when 'rstc_medical' then 20
      when 'liability_release' then 30
      when 'minor_authorization' then 40
      else 50
    end,
    true
  from public.experience_types experiences
  join public.document_templates templates
    on templates.center_id = p_center_id
  where experiences.center_id = p_center_id
    and (
      templates.template_key in ('gdpr')
      or (experiences.experience_key in ('discover_scuba', 'open_water_course', 'guided_dive') and templates.template_key in ('rstc_medical', 'liability_release'))
      or (experiences.experience_key in ('snorkel', 'kayak', 'paddle_surf', 'boat_trip') and templates.template_key in ('liability_release'))
    )
  on conflict do nothing;
end;
$$;

select public.seed_customer_defaults_for_center('00000000-0000-4000-8000-000000000001'::uuid, 'es');

with seed_customers (
  id,
  first_name,
  last_name,
  document_number,
  phone,
  email,
  avatar_url,
  certification_agency,
  certification_level,
  logged_dives,
  last_dive_at,
  status,
  notes
) as (
  values
    ('00000000-0000-4000-8000-000000002001'::uuid, 'Ana', 'Morales', '12345678Z', '+34600111222', 'ana.morales@example.com', null, 'PADI', 'Advanced Open Water Diver', 42, '2026-06-18'::date, 'active', 'Prefiere botella de aluminio.'),
    ('00000000-0000-4000-8000-000000002002'::uuid, 'Javier', 'Nadal', '23456789D', '+34600333444', 'javier.nadal@example.com', null, 'SSI', 'Open Water Diver', 12, '2026-05-09'::date, 'review_required', 'Pendiente revisar cuestionario médico.'),
    ('00000000-0000-4000-8000-000000002003'::uuid, 'Marta', 'Gil', '34567890X', '+34600555666', 'marta.gil@example.com', null, 'FEDAS', 'Buceador 2 estrellas', 87, '2026-06-29'::date, 'active', '')
)
insert into public.customers (
  id,
  center_id,
  first_name,
  last_name,
  document_number,
  phone,
  email,
  avatar_url,
  certification_agency,
  certification_level,
  logged_dives,
  last_dive_at,
  status,
  notes
)
select
  id,
  '00000000-0000-4000-8000-000000000001'::uuid,
  first_name,
  last_name,
  document_number,
  phone,
  email,
  avatar_url,
  certification_agency,
  certification_level,
  logged_dives,
  last_dive_at,
  status,
  notes
from seed_customers
on conflict (id) do update set
  first_name = excluded.first_name,
  last_name = excluded.last_name,
  document_number = excluded.document_number,
  phone = excluded.phone,
  email = excluded.email,
  certification_agency = excluded.certification_agency,
  certification_level = excluded.certification_level,
  logged_dives = excluded.logged_dives,
  last_dive_at = excluded.last_dive_at,
  status = excluded.status,
  notes = excluded.notes;

insert into public.customer_certifications (
  center_id,
  customer_id,
  agency,
  level,
  certification_number,
  issued_at,
  verified
) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000002001', 'PADI', 'Advanced Open Water Diver', 'PADI-AOW-88421', '2023-07-14', true),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000002002', 'SSI', 'Open Water Diver', 'SSI-OWD-44210', '2025-09-03', true),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000002003', 'FEDAS', 'Buceador 2 estrellas', 'FEDAS-B2E-1984', '2021-06-20', true)
on conflict do nothing;

insert into public.customer_pending_items (
  center_id,
  customer_id,
  item_type,
  description,
  occurred_at,
  quantity,
  amount,
  status
) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000002001', 'dive', 'Inmersión guiada Isla Medas', '2026-07-01', 1, 45, 'pending'),
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000002002', 'rental', 'Alquiler botella 12L', '2026-07-01', 1, 12, 'pending')
on conflict do nothing;

insert into public.customer_checkin_sessions (
  id,
  center_id,
  customer_id,
  experience_type_id,
  token,
  first_visit,
  otp_channel,
  phone,
  email,
  status,
  started_at
)
select
  '00000000-0000-4000-8000-000000003001'::uuid,
  '00000000-0000-4000-8000-000000000001'::uuid,
  '00000000-0000-4000-8000-000000002002'::uuid,
  experiences.id,
  'demo-checkin-javier',
  false,
  'sms',
  '+34600333444',
  'javier.nadal@example.com',
  'in_progress',
  now()
from public.experience_types experiences
where experiences.center_id = '00000000-0000-4000-8000-000000000001'::uuid
  and experiences.experience_key = 'discover_scuba'
on conflict (token) do nothing;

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

  perform public.seed_customer_defaults_for_center(v_center_id, v_locale);

  return v_center_id;
end;
$$;

grant execute on function public.seed_customer_defaults_for_center(uuid, text) to service_role;
grant execute on function public.create_center_with_default_roles(text, text) to service_role;
