insert into public.default_positions (
  locale,
  position_key,
  name,
  description,
  assigned_people_count,
  sort_order
) values
  (
    'es',
    'compressor_manager',
    'Encargado de compresor',
    'Responsable de carga de botellas y mantenimiento del compresor.',
    0,
    60
  ),
  (
    'en',
    'compressor_manager',
    'Compressor manager',
    'Responsible for cylinder filling and compressor maintenance.',
    0,
    60
  )
on conflict (locale, position_key) do update set
  name = excluded.name,
  description = excluded.description,
  assigned_people_count = excluded.assigned_people_count,
  sort_order = excluded.sort_order;

insert into public.positions (
  center_id,
  name,
  description,
  assigned_people_count,
  sort_order
)
select
  '00000000-0000-4000-8000-000000000001'::uuid,
  name,
  description,
  assigned_people_count,
  sort_order
from public.default_positions
where locale = 'es'
  and position_key = 'compressor_manager'
on conflict do nothing;
