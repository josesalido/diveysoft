alter table public.default_boat_document_templates
  add column if not exists alert_enabled boolean not null default true;

alter table public.boat_documents
  add column if not exists alert_enabled boolean not null default true;
