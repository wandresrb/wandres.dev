# Una cola de un productor y un consumidor

Escribe en `src/solution.hpp` una cola circular sin cerrojos para un productor y un consumidor. `tail_` cuenta cuántos valores puso el productor y `head_` cuántos sacó el consumidor. Solo crecen: la celda de la cuenta `i` es `i % capacidad_`, y hay `tail_ - head_` valores dentro.

- `poner(x)`: si hay `capacidad_` valores devuelve `false`. Si no, escribe la celda y publica la nueva cuenta.
- `sacar(x)`: si no hay valores devuelve `false`. Si no, lee la celda y publica la nueva cuenta.

La lógica ya está en el código inicial, y en un solo hilo funciona. Lo que falta son los órdenes de memoria, y un detalle de orden entre dos líneas si cambias algo.

## Un modelo, no una máquina

`src/sim.hpp` no usa hilos: los tests dicen quién corre en cada operación. `sim::Atomico` se usa como `std::atomic<std::size_t>`, y `sim::Celda` como un `int` sin proteger. El modelo aplica la regla del peor caso: **lo que un hilo escribe en una celda, el otro solo lo ve si hubo una pareja `release` y `acquire` sobre el mismo atómico**. Si no la hubo, la lectura da lo que hubiera antes en esa memoria, que en el modelo es -1.

También vale al revés. Si el productor reescribe una celda sin haber visto, con `acquire`, que el consumidor publicó con `release` que ya la leyó, el modelo cuenta una **pisada**, y deben ser 0.

Usa el orden más débil que sirva: `relaxed` para leer tu propio contador. Una máquina real no siempre falla así, y por eso este código «funciona» en muchas pruebas. Este modelo comprueba el razonamiento, no detecta una carrera real.

Edita `src/solution.hpp`. No cambies `src/sim.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
