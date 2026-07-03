grant usage on schema public to service_role;

grant select, insert, update, delete on public.centers to service_role;
grant select, insert, update, delete on public.role_colors to service_role;
grant select, insert, update, delete on public.default_roles to service_role;
grant select, insert, update, delete on public.roles to service_role;

grant execute on function public.create_center_with_default_roles(text, text) to service_role;
