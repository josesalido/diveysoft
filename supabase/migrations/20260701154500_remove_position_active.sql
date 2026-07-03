alter table public.positions
  drop column if exists active;

alter table public.default_positions
  drop column if exists active;

drop index if exists positions_center_active_idx;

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

  return v_center_id;
end;
$$;
