# Reservas de una sala

La universidad tiene una sola sala y recibe pedidos de reserva. Cada pedido dice a qué hora empieza y a qué hora termina. No caben dos a la vez, y quieren aceptar **el mayor número posible** de pedidos. No importa cuánto dure cada uno.

Un pedido puede empezar justo a la hora en que termina otro: `(1, 4)` y `(4, 6)` no se solapan. El pedido `(i, f)` ocupa la sala desde `i` hasta `f`, con `i < f`.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

**`max_reservas(pedidos: &[(i32, i32)]) -> usize`** devuelve cuántos pedidos se pueden aceptar como máximo. Los pedidos llegan en cualquier orden y pueden repetirse. La lista puede estar vacía.

No pruebes todos los subconjuntos: la prueba trae listas de cientos de pedidos. Usa una regla voraz, y usa la que el tema demuestra. Las reglas «el que empieza antes» y «el más corto» aciertan en muchos ejemplos y fallan aquí.

## Ejemplos

| Pedidos | Resultado | Por qué |
|---|---|---|
| `(1,4) (3,5) (0,6) (5,7) (8,11)` | 3 | `(1,4)`, `(5,7)` y `(8,11)` |
| `(0,10) (1,2) (3,4)` | 2 | empezar antes acepta solo `(0,10)` |
| `(0,4) (3,5) (4,8)` | 2 | el más corto acepta solo `(3,5)` |
| `(1,4) (4,6)` | 2 | se tocan sin solaparse |
| `(2,3) (2,3)` | 1 | dos pedidos iguales chocan |
| ninguno | 0 | |

## Cómo se comprueba

El programa recibe una línea por caso y responde una línea:

- `reservas i₀ f₀ i₁ f₁ …` responde cuántos pedidos se aceptan. Sin números, la lista está vacía.

Las horas son enteros y pueden ser negativas.

Si falla, vuelve a la sección «Demostrar la regla con un intercambio» del tema.
