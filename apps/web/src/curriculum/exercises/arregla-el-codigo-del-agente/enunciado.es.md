# Arregla el código del agente

Un agente escribió estas dos funciones. Sus pruebas pasan: el resultado es correcto. Pero con datos reales no terminan.

`unicos(datos)` cuenta los valores distintos de una lista. `suma_en_orden(cola)` atiende la cola en orden: al turno `t` (desde 0) le suma `t × valor`.

Tu trabajo es **que sigan dando lo mismo** y terminen con un millón de datos en menos de un segundo. No hace falta reescribirlas enteras: en cada una hay una sola línea con el problema.

La sesión tiene `u n` y `s n`, que llaman a tus funciones con `n` datos generados.

**Si dudas de cuál es la línea**, cuenta: ¿qué se hace muchas veces y cuánto cuesta cada vez? Son dos de los cinco patrones del tema.

No cambies lo que devuelven: el resultado debe ser idéntico.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
