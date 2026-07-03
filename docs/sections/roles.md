# Roles

## Alcance Inicial

La sección `Administración > Roles`, con ruta técnica `/administration/roles`, gestiona los roles de permisos dentro de Divey.

La primera pantalla ya está conectada a API y base de datos local. Gestiona el CRUD básico de roles con:

- Rol.
- Bloque estático de permisos pendiente de definición.
- Acciones de edición y eliminación.

También muestra el botón circular estándar `+`. Abre un modal funcional de creación.

## Reglas Funcionales

- Un rol define permisos de aplicación.
- Un rol no representa un cargo operativo.
- Los roles solo aplican a usuarios con acceso a Divey.
- Los roles tienen `nombre` y `color` como datos 1:1 iniciales.
- El color se muestra visualmente en la propia etiqueta del rol, no como columna separada.
- El color debe elegirse desde una paleta acotada, no desde un selector libre.
- La tabla `roles` siempre incluye `center_id` para aislamiento multi-tenant.
- La tabla `default_roles` contiene roles base por idioma para poblar nuevos centros.
- La tabla `role_colors` contiene la paleta permitida para etiquetas de rol.
- `role_colors.id` es la key estable del color.
- Los nombres visibles de colores no se guardan en BBDD; se resuelven desde archivos de idioma. En español viven en `apps/web/src/i18n/es.ts`.
- La interfaz no debe usar `window.confirm` ni diálogos nativos del navegador; la eliminación usa un modal de confirmación propio.
- Los modales de confirmación de borrado usan mensajes genéricos, sin repetir el nombre, etiqueta o ficha visual de la entidad que se elimina.
- Los botones de crear y guardar usan textos genéricos: `Nuevo` y `Guardar`.
- Los botones de creación usan el botón circular estándar `+` compartido.
- Las palabras y frases de esta pantalla deben resolverse desde `apps/web/src/i18n/es.ts`.
- Los permisos definitivos se definirán más adelante.

## Pendiente De Definir

- Matriz de permisos por rol.
- Roles protegidos del sistema.
- Edición de permisos dentro del modal de rol.
- Reglas de desactivación cuando hay usuarios asignados.
- Auditoría de cambios de permisos.
