# Usuarios

## Alcance Inicial

La sección `Administración > Usuarios`, con ruta técnica `/administration/users`, gestiona las personas con acceso privado a la aplicación. No representa todo el personal del centro; para eso se usa `RRHH > Personal`, con ruta técnica `/hr/staff`.

La pantalla ya está conectada a API y base de datos local. Gestiona el CRUD básico de usuarios con:

- Avatar.
- Usuario, mostrando nombre y apellidos juntos.
- Email, mostrado como texto secundario bajo el usuario.
- Rol, presentado como label/badge.
- Último acceso.
- Estado activo/inactivo.
- Acciones de edición y eliminación.

También muestra el botón circular estándar `+`. Abre un modal funcional de creación.

## Reglas Funcionales

- `nombre` y `apellidos` son campos separados.
- Solo `nombre` será obligatorio.
- `email` es obligatorio porque identifica el acceso del usuario a la aplicación.
- El email se guarda normalizado en minúsculas.
- El usuario podrá subir una foto de perfil.
- Si el usuario no tiene foto, el avatar mostrará iniciales dentro de una bola del mismo color que el botón primario de creación.
- Si hay `nombre` y `apellidos`, las iniciales serán la primera letra del nombre y la primera letra del apellido.
- Si no hay `apellidos` y el nombre es compuesto, las iniciales serán la primera letra de las dos primeras partes del nombre.
- Si no hay `apellidos` y el nombre tiene una sola palabra, las iniciales serán las dos primeras letras del nombre.
- El `rol` se usará para permisos.
- El `rol` es un rol de permisos de aplicación, no un cargo operativo.
- La tabla `users` siempre incluye `center_id` para aislamiento multi-tenant.
- La tabla `users` referencia `roles` con una FK compuesta `(role_id, center_id)` para impedir asignar roles de otro centro.
- Un usuario `inactivo` no puede hacer login.
- Un usuario `inactivo` no puede usar la aplicación.
- El backend debe comprobar el estado activo del usuario en cada llamada autenticada, no solo durante el login, para cortar el acceso si se desactiva durante una sesión de trabajo.
- La eliminación usa modal propio, sin `window.confirm`, con copy genérico y sin ficha visual del usuario.
- Los botones de crear y guardar usan textos genéricos: `Nuevo` y `Guardar`.
- Las palabras y frases de esta pantalla deben resolverse desde `apps/web/src/i18n/es.ts`.

## Pendiente De Definir

- Integración con Supabase Auth para credenciales reales.
- Reglas de invitación y activación.
- Auditoría de cambios de estado activo/inactivo.
