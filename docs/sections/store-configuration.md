# Config. Tienda

`Config. Tienda` administra la estructura vendible del centro para venta física directa. La venta, TPV, carrito, checkout y tienda pública quedan fuera de esta fase.

## Modelo Conceptual

- `Categorías`: árbol recursivo con N niveles. En una categoría se pueden crear subcategorías o productos.
- `Campos personalizados`: se definen en la categoría/subcategoría. Un producto no define campos; solo rellena los campos de su categoría.
- `Productos`: artículos físicos o servicios vendibles.
- `Stock`: se controla mediante movimientos. No se edita el stock directamente.
- `Importar productos`: acepta JSON Divey para crear categorías, campos y productos tras una previsualización.

## Campos Personalizados

Tipos soportados:

- Texto.
- Numérico.
- Desplegable.
- Radio.
- Checkbox sí/no.
- Textarea.
- Archivo.

Los campos `select` y `radio` pueden tener opciones. Las opciones se muestran por texto ASC y solo una puede marcarse como valor por defecto.

Una subcategoría puede copiar los campos de la categoría padre. La copia genera campos independientes; los cambios posteriores en el padre no se sincronizan con la hija.

## Precios Variables

Cada producto tiene precio base. Una categoría/subcategoría puede marcar como máximo un campo seleccionable (`select` o `radio`) como determinante de precio.

Si el producto tiene precios configurados para las opciones de ese campo, se usa el precio de la opción seleccionada. Si no, se usa el precio base del producto.

No se modelan precios por combinación de varios campos para evitar sobreingeniería. Si un centro necesita esa casuística, puede crear productos separados.

## Campo Archivo

El campo personalizado de tipo archivo enlaza un nombre visible con un archivo adjunto del producto. Casos previstos:

- Guía de tallas.
- Catálogo del fabricante.
- Manual de uso.
- Ficha técnica.
- Garantía.

## Stock

Todo cambio de stock debe generar un movimiento:

- Stock inicial.
- Compra / entrada.
- Venta / salida.
- Ajuste.
- Devolución.
- Merma / pérdida.
- Reserva.
- Liberación.

El listado muestra alerta visual cuando `stock_on_hand <= min_stock_alert`.

## Futuro Online

La tienda online pública no se implementa ahora, pero el modelo queda preparado:

- `online_visible` en categoría, subcategoría y producto.
- Un producto solo será visible online si él y todos sus ancestros son visibles.
- Política futura de stock online:
  - Mismo stock físico.
  - Reservar mínimo físico.
  - Stock online independiente.

Ejemplo: si hay 10 unidades físicas y el centro reserva 3 para venta presencial, la tienda online podrá vender 7.

## Defaults

Al crear un centro se siembra una estructura de categorías y subcategorías por defecto, sin productos. El centro puede modificarla libremente.
