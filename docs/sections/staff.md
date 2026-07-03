# Personal

## Alcance Inicial

La sección `RRHH > Personal`, con ruta técnica `/hr/staff`, gestiona las personas que trabajan o colaboran con el centro, tengan o no acceso a Divey.

La pantalla ya está conectada a API y base de datos local. Gestiona el CRUD básico de personal con:

- Avatar.
- Persona.
- Cargos, con asignación múltiple.
- Acceso app.
- Estado activo/inactivo.
- Acciones de edición y eliminación.

También muestra el botón primario pequeño `Nuevo` con el icono relleno `PlusCircleIcon` a la izquierda. Abre un modal funcional de creación.

## Reglas Funcionales

- `Personal` es la fuente principal de personas del centro.
- Una persona puede existir sin usuario de acceso.
- `Acceso app` indica si esa persona tiene usuario vinculado.
- Una persona inactiva no debería estar disponible para nuevas asignaciones operativas.
- Si una persona inactiva tiene usuario vinculado, el acceso deberá bloquearse cuando implementemos backend.
- Los `cargos` de esta sección son funciones operativas del centro.
- Una persona puede tener varios cargos asignados.
- La relación entre `Personal` y `Cargos` es N:M mediante `staff_positions`.
- La tabla `staff` siempre incluye `center_id` para aislamiento multi-tenant.
- `staff.user_id` es opcional y vincula una persona con un usuario de acceso a la aplicación.
- La eliminación usa modal propio, sin `window.confirm`, con copy genérico y sin ficha visual de la persona.
- Los botones de crear y guardar usan textos genéricos: `Nuevo` y `Guardar`.
- Las palabras y frases de esta pantalla deben resolverse desde `apps/web/src/i18n/es.ts`.

## Pendiente De Definir

- Auditoría de altas, bajas y cambios de estado.
- Reglas exactas para bloquear el usuario vinculado cuando una persona se marque como inactiva.
