# Los k mayores de un flujo

Un servicio quiere conocer en todo momento las `k` peticiones más lentas, entre millones que nunca termina de recibir. No puede guardarlas todas. Vas a escribir el filtro del tema: un heap mínimo de tamaño `k`, con su array a la vista.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`. No uses `BinaryHeap`: se comprueba el array.

**`Top::nuevo(k: usize) -> Top`** crea el filtro vacío, con `k ≥ 1`.

**`ver(&mut self, v: i32)`** procesa un valor:

- si hay menos de `k` valores, hace `push`: escribe al final y sube mientras sea menor que su padre;
- si no, y `v` es mayor que la raíz, escribe `v` en la raíz y baja: cambia con el hijo menor, y si son iguales con el izquierdo, mientras el padre sea mayor que él;
- si no, no hace nada. Un valor igual a la raíz no entra.

**`heap(&self) -> &[i32]`** devuelve el array del heap tal cual.

**`mayores(&self) -> Vec<i32>`** devuelve los valores guardados de mayor a menor, sin modificar el heap.

## Ejemplos

Con `k = 3` y el flujo `4 10 3 8 6 12 1 9`:

| Tras ver | `heap` |
|---|---|
| 4 | `4` |
| 10 | `4 10` |
| 3 | `3 10 4` |
| 8 | `4 10 8` |
| 6 | `6 10 8` |
| 12 | `8 10 12` |
| 1 | `8 10 12` |
| 9 | `9 10 12` |

Al final, `mayores` es `12 10 9`.

## Cómo se comprueba

El programa recibe una operación por línea y responde una línea:

- `nuevo k` responde `ok` y empieza un filtro;
- `ver v` procesa el valor y responde el array del heap;
- `mayores` responde los valores de mayor a menor, o `-` si no hay.

Si falla, vuelve a la sección «Los k mayores de un flujo» del tema.
