# Cargos

## Alcance Inicial

La sección `RRHH > Cargos`, con ruta técnica `/hr/positions`, gestiona los cargos operativos que puede desempeñar el personal del centro.

La pantalla ya está conectada a API y base de datos local. Gestiona el CRUD básico de cargos con:

- Cargo.
- Descripción.
- Personas asignadas.
- Acciones de edición y eliminación.

También muestra el botón primario pequeño `Nuevo` con el icono relleno `PlusCircleIcon` a la izquierda. Abre un modal funcional de creación.

## Reglas Funcionales

- Un cargo representa una función operativa, no un nivel laboral.
- Ejemplos de cargos: `Instructor`, `Divemaster`, `Patrón`, `Recepción`, `Auxiliar`, `Encargado de compresor`.
- Los cargos sirven para organizar la operativa del centro y futuras asignaciones.
- Los cargos no conceden permisos de aplicación.
- La tabla `positions` siempre incluye `center_id` para aislamiento multi-tenant.
- La tabla `default_positions` contiene cargos base por idioma para poblar nuevos centros.
- Los valores iniciales de `default_positions` salen de la maqueta aprobada y ajustes posteriores: `Instructor`, `Divemaster`, `Patrón`, `Recepción`, `Auxiliar`, `Encargado de compresor`.
- `assigned_people_count` se usa de momento como contador sembrado desde la maqueta. Cuando exista la relación real con `Personal`, debe calcularse desde asignaciones y no editarse manualmente.
- La eliminación usa modal propio, sin `window.confirm`, con copy genérico y sin ficha visual del cargo.
- Los botones de crear y guardar usan textos genéricos: `Nuevo` y `Guardar`.
- Las palabras y frases de esta pantalla deben resolverse desde `apps/web/src/i18n/es.ts`.

## Pendiente De Definir

- Si una persona puede tener uno o varios cargos.
- La relación con `Personal` ya es N:M mediante `staff_positions`.
- Reglas de eliminación cuando hay personas asignadas.
- Orden de visualización y agrupación de cargos.
- Campos adicionales para operativa futura.
