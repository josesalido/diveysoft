# Barcos

## Objetivo

`Barcos` gestiona las embarcaciones del centro de buceo. Es un módulo administrativo y operativo: identifica cada barco, muestra su estado, ayuda a controlar documentación, mantenimientos, checklist, combustible y dotación necesaria.

## Ruta Y Menú

- Ruta frontend: `/boats`.
- Ruta de ficha: `/boats/[id]`.
- API principal: `/api/boats`.
- El menú muestra `Barcos` como enlace directo encima de `RRHH`, no como desplegable.

## Modelo Conceptual

- Un centro puede tener cero, uno, dos o más barcos, aunque la UI está optimizada para los casos habituales de cero a tres.
- El listado usa cards, no tabla, para que uno o dos barcos tengan presencia suficiente.
- Cada barco pertenece a un único centro mediante `center_id`.
- La foto se guarda como URL por ahora; la subida real a Supabase Storage queda preparada para una fase posterior.
- Las plazas efectivas se calculan en UI como `personas autorizadas - tripulación requerida`.
- La interfaz no expone un selector de tipo de capacidad. Para operar el centro interesa trabajar con personas autorizadas totales, tripulación requerida y plazas efectivas calculadas.

## Datos Del Barco

Datos 1:1:

- Nombre.
- Foto.
- Matrícula.
- Lista de registro.
- Estado: operativo, en mantenimiento o inactivo.
- Puerto base.
- Amarre.
- Eslora, manga, motores, potencia y depósito.
- Personas autorizadas, tripulación requerida y plazas efectivas calculadas.
- Notas internas.

Relaciones:

- `boat_documents`: documentación, vencimientos configurables y avisos activables/desactivables por documento.
- `boat_maintenance_records`: mantenimientos y próximas revisiones.
- `boat_checklist_items`: checklist semáforo con estados `ok`, `review`, `critical`, `unknown`.
- `boat_fuel_logs`: repostajes y costes.
- `boat_staff_requirements`: cargos operativos necesarios, vinculados a `positions`.

## Defaults

Al crear un barco desde API se siembran:

- Plantillas de documentación activas para el idioma del centro.
- Elementos de checklist activos para el idioma del centro.

Si no hay defaults para el idioma del centro, se usa `es`.

## Criterio Legal

Divey no debe codificar una periodicidad legal universal como si aplicara a todos los barcos. La normativa española depende de lista, eslora, uso, documentación y tipo de embarcación. Por eso el producto modela fechas de vencimiento y alertas configurables por documento o revisión.

Referencias tenidas en cuenta:

- RD 1027/1989: lista sexta para embarcaciones deportivas o de recreo explotadas con fines lucrativos.
- RD 1435/2010: abanderamiento y matriculación en listas sexta y séptima.
- RD 1434/1999: reconocimientos de embarcaciones de recreo; lista sexta con reconocimientos periódicos en plazo máximo de cinco años.
- RD 1381/2002: recibos/justificantes relacionados con residuos en determinados casos.

## Estado Actual

- Implementado CRUD principal de barcos.
- El alta rápida de barco se hace desde `/boats` con un modal pequeño que solo pide `Nombre del barco`. Al insertar, redirige a `/boats/[id]`.
- No existe pantalla separada de edición. La ficha `/boats/[id]` es también la pantalla de edición.
- Implementada ficha con foto de barco, datos principales editables y cards a todo el ancho de la zona de contenido.
- Las horas motor ya no son un campo directo del barco. Se gestionan como `boat_engine_hour_readings`, con fecha, horas y notas. La ficha muestra como horas actuales la última lectura.
- El checklist se gestiona como CRUD independiente dentro de la ficha. Los elementos por defecto se insertan al crear el barco, pero pueden eliminarse o ampliarse libremente.
- Implementada asignación de patrones desde `Personal`: un barco puede tener N patrones y solo uno marcado como principal.
- Todos los CRUD 1:N de la ficha usan el mismo patrón: botón circular `+` sin texto en la cabecera de la card, modal para crear, modal para editar con los datos precargados y modal genérico de confirmación para borrar.
- Implementado CRUD de documentación.
- Los avisos de vencimiento de documentos se pueden activar o desactivar. Si están activos, el listado muestra una campanita junto al aviso.
- Implementado CRUD de mantenimientos.
- Implementado CRUD de combustible. Por ahora combustible solo pide fecha e importe en euros.
