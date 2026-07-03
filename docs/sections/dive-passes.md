# Bonos Inmersiones

## Alcance Inicial

La sección `Administración > Bonos inmersiones`, con ruta técnica `/administration/dive-passes`, gestiona los bonos de inmersiones que un centro podrá vender o asignar a sus clientes.

La pantalla está conectada a API y base de datos local. El listado muestra:

- Bono, como etiqueta con color.
- Precio actual, calculado por la fecha en curso.
- Número de complementos configurados.
- Acciones de edición y eliminación.

El alta sigue el patrón de barcos: el botón circular `+` abre un modal pequeño que solo solicita el nombre del bono. Tras insertar, la aplicación redirige a la ficha editable del bono.

## Reglas Funcionales

- Un bono pertenece siempre a un centro mediante `center_id`.
- Un bono tiene `name` y `color_id` como datos principales.
- El color usa la paleta acotada de `role_colors`; no hay selector libre.
- La ficha del bono es la única superficie de edición completa.
- Las tarifas del bono son un 1:N en `dive_pass_prices`.
- Cada tarifa tiene `start_date`, `end_date` y `price_amount`.
- Al crear o editar una tarifa, el sistema recalcula la continuidad: la fecha fin de cada tarifa se fija como el día anterior al inicio de la siguiente.
- La última tarifa queda sin `end_date`.
- En el listado de tarifas, la fila que cubre la fecha en curso muestra la etiqueta `Precio actual`.
- Los complementos del bono son un 1:N en `dive_pass_addons`.
- Cada complemento tiene nombre y precio fijo.
- Los complementos se sumarán al precio final cuando un cliente compre o reciba un bono.
- Dos clientes pueden tener el mismo bono con precio final distinto si eligen complementos distintos.
- Al crear un bono se siembran los complementos por defecto del centro.
- Al crear un nuevo centro, se siembran los complementos base en `center_dive_pass_addon_defaults` desde `default_dive_pass_addons`.

## Complementos Por Defecto

- Chaleco / BCD.
- Traje húmedo.
- Traje seco.
- Lastre.
- Escarpines.
- Aletas.

## API Y Persistencia

- Listado y CRUD principal: `/api/dive-passes`.
- Ficha: `/api/dive-passes/:id`.
- Tarifas: `/api/dive-passes/:id/prices`.
- Complementos: `/api/dive-passes/:id/addons`.
- Tablas principales: `dive_passes`, `dive_pass_prices`, `dive_pass_addons`.
- Tablas de defaults: `default_dive_pass_addons`, `center_dive_pass_addon_defaults`.

## Pendiente De Definir

- Relación con clientes y compras reales de bonos.
- Reglas de consumo de inmersiones incluidas en el bono.
- Auditoría de cambios de tarifas.
- Validaciones de solapamiento más estrictas si se permite edición avanzada de fechas históricas.
