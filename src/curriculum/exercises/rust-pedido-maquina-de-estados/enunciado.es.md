# Un pedido y sus estados

Una tienda en línea sigue cada pedido desde que se crea hasta que llega o se cancela. Hoy lo guarda con cuatro banderas, `pagado`, `enviado`, `entregado` y `cancelado`, y una guía y un motivo que a veces están vacíos. Ya apareció un pedido enviado y cancelado a la vez, y nadie sabe qué significa.

Vas a escribir el `Pedido` de nuevo, con los estados en el tipo.

## Los estados

Un pedido está en uno de estos cinco estados:

| Estado | Lleva |
|---|---|
| pendiente de pago | nada más |
| pagado | nada más |
| enviado | la guía de la transportadora |
| entregado | nada más |
| cancelado | el motivo |

La guía solo existe mientras el pedido viaja. El motivo solo existe si se canceló. Diseña tú el `enum` con esas cinco variantes y guarda los datos dentro de las variantes que los tienen. En `Pedido` quedan los datos que siempre están: el número, el estado y cuántos eventos se rechazaron.

## Los eventos

Cada evento es un método. Si el evento vale en el estado actual, cambia el estado y devuelve `true`. Si no vale, deja el estado como estaba, suma uno a los rechazados y devuelve `false`.

| Método | Vale en | Lleva a |
|---|---|---|
| `pagar()` | pendiente de pago | pagado |
| `enviar(guia)` | pagado | enviado, con esa guía |
| `entregar()` | enviado | entregado |
| `cancelar(motivo)` | pendiente de pago o pagado | cancelado, con ese motivo |

Entregado y cancelado son finales: ningún evento los cambia.

## Las consultas

**`guia(&self) -> Option<&str>`** devuelve `Some` con la guía si el pedido está enviado, y `None` en cualquier otro estado.

**`rechazados(&self) -> u32`** devuelve cuántos eventos se rechazaron.

**`resumen(&self) -> String`** describe el pedido:

| Estado | Resumen del pedido 7 |
|---|---|
| pendiente de pago | `pedido 7: pendiente de pago` |
| pagado | `pedido 7: pagado` |
| enviado con la guía AB-123 | `pedido 7: enviado con la guía AB-123` |
| entregado | `pedido 7: entregado` |
| cancelado por «sin stock» | `pedido 7: cancelado (sin stock)` |

Para guardar la guía o el motivo, que llegan como `&str`, crea un `String` con `String::from(guia)`.

## Cómo se comprueba

Edita `src/lib.rs`. El código de inicio compila, pero casi todos los métodos terminan en `todo!()`, así que todos los tests fallan al empezar. Los tests de `tests/public.rs` recorren pedidos completos, eventos rechazados y los dos estados finales. Léelos y corre `cargo test`.

Si un test falla, vuelve a la clase «Enums y match: los estados que existen y ninguno más», a los pasos del reproductor.
