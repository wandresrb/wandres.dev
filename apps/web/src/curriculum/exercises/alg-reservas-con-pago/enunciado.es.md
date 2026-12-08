# Reservas con pago

Te llegan tres pedidos en la misma semana y parecen el mismo trabajo. No lo son. El ejercicio no te dice qué estrategia usar en cada uno: esa decisión es lo que practicas. Antes de escribir, haz las cuatro preguntas del tema en cada problema.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

**`mas_reservas(pedidos: &[(i32, i32, i32)]) -> usize`.** Cada pedido es `(inicio, fin, pago)`. Una sala admite una reserva a la vez, y una puede empezar justo cuando termina otra. Devuelve el mayor **número** de pedidos que se pueden aceptar. El pago no importa aquí.

**`mas_pago(pedidos: &[(i32, i32, i32)]) -> i64`.** Con los mismos pedidos y las mismas reglas, devuelve el mayor **pago total**. Los pagos son positivos.

**`triangulo(filas: &[Vec<i32>]) -> i64`.** Un conductor baja por un triángulo de `n` filas. La fila `i` tiene `i + 1` valores. Desde la posición `j` de una fila se baja a la posición `j` o `j + 1` de la siguiente. Devuelve la **menor suma** de un camino desde la cima hasta la última fila. Los valores pueden ser negativos.

## Ejemplos

| Llamada | Resultado | Por qué |
|---|---|---|
| `mas_reservas` con `(1,4,3) (3,5,5) (0,6,8) (5,7,4) (4,9,7) (7,10,3)` | 3 | A, D y F del tema |
| `mas_pago` con esos mismos pedidos | 12 | B, D y F; terminar antes da 10 |
| `mas_pago` con `(0,3,2) (4,7,2) (1,6,9)` | 9 | el pedido largo paga más que los dos cortos |
| `triangulo([[9],[2,1],[4,8,9]])` | 15 | 9 + 2 + 4; bajar al menor da 18 |
| `triangulo([[5]])` | 5 | |
| cualquiera sin pedidos | 0 | |

## Tamaños

Hay hasta 300 pedidos y hasta 200 filas. Probar subconjuntos o todos los caminos no termina. La misma regla no sirve para los tres problemas.

## Cómo se comprueba

El programa recibe una operación por línea y responde una línea:

- `reservas i f p i f p …`;
- `pago i f p i f p …`;
- `triangulo v v v …`, con los valores fila por fila: 1 valor, luego 2, luego 3, y así.

Si falla, vuelve a la sección «Voraz o programación dinámica» del tema.
