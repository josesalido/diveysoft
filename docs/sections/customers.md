# Clientes

## Objetivo

`Clientes` centraliza la ficha de las personas que realizan actividades con el centro. La ficha no es solo contacto: también recoge documentos, check-ins, certificaciones, bonos, inmersiones, alquileres, pendientes, notas y archivos.

## Ruta Y Menú

- Ruta listado: `/customers`.
- Ruta ficha: `/customers/[id]`.
- Ruta pública de check-in: `/checkin/[token]`.
- API principal: `/api/customers`.
- APIs públicas de check-in: `/api/checkins/:token`.

## Modelo Conceptual

- Un cliente pertenece siempre a un centro mediante `center_id`.
- La sección visible para servicios disfrutados/no cobrados se llama `Pendientes`, no `Compras pendientes`.
- Las respuestas médicas se guardan estructuradas y también quedan reflejadas en el PDF generado, con acceso restringido y auditoría.
- La firma inicial es una firma electrónica simple reforzada por OTP y registro de auditoría.
- En local, SMS/email/PDF se simulan, pero el modelo guarda identificadores de proveedor, tracking de envío, tracking de entrega, timestamps y hash de PDF.

## Datos Principales

- Identidad: nombre, apellidos, DNI/NIE/pasaporte, fecha de nacimiento, nacionalidad e idioma.
- Contacto: teléfono, email y dirección.
- Selfie/avatar: `avatar_url`, capturable en el check-in móvil cuando se conecte almacenamiento real.
- Perfil de buceo: certificadora, nivel, inmersiones registradas, última inmersión, seguro y póliza.
- Equipo: talla de traje, BCD, escarpines, aletas y lastre habitual.
- Emergencia: contacto y teléfono.
- Privacidad: consentimiento comercial.
- Estado: activo, archivado o requiere revisión.

## Relaciones

- `customer_certifications`.
- `document_instances`, `document_answers`, `document_signatures`, `document_delivery_events`, `document_audit_events`.
- `customer_checkin_sessions`.
- `customer_dive_pass_purchases`, `customer_dive_pass_purchase_addons`, `customer_dive_pass_usages`.
- `customer_dive_logs`.
- `customer_rentals`.
- `customer_pending_items`.
- `customer_notes`.
- `customer_files`.

## Experiencias Y Documentos

`experience_types` define las experiencias del centro: bautismo, curso Open Water Diver, inmersión guiada, snorkel, kayak, paddle surf, ruta en barco, etc.

`experience_document_requirements` define qué documentos exige cada experiencia, si son obligatorios y el orden de firma.

`document_templates` y `document_template_versions` mantienen plantillas versionadas. Una versión usada para firmar no debe mutarse; editar una plantilla debe crear una versión nueva.

Los documentos con preguntas usan `document_questions`, con tipos como `yes_no`, `textarea`, `date`, `number`, `select` y `checkbox`.

## Asistente De Check-In

El asistente de `/checkin/[token]` es determinista, no depende de IA:

1. Identifica o crea el cliente por documento.
2. Solicita teléfono, email y canal OTP.
3. Permite preparar selfie/avatar.
4. Calcula documentos pendientes según experiencia.
5. Presenta documentos en el orden configurado.
6. Para documentos de lectura, muestra la plantilla renderizada y firma con OTP.
7. Para formularios médicos, hace preguntas una a una y guarda respuestas estructuradas.
8. Firma cada documento con OTP independiente.
9. Genera una referencia local de PDF y hash.
10. Finaliza con pantalla de agradecimiento.

## Pendiente

- Subida real de selfie/PDF a Supabase Storage.
- Proveedor real de SMS/email.
- Editor visual de plantillas y variables.
- CRUD completo en UI para cada relación 1:N.
- Revisión legal final de plantillas, textos de timbrado y conservación documental.
