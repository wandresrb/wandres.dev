# Unir dos tareas

`unir(a, b)` recibe dos futuros y termina cuando terminaron los dos, con sus dos salidas. Es el `join` de la clase, el que en tokio se escribe `tokio::join!(a, b)`.

El `unir` de `src/lib.rs` compila y devuelve lo correcto, pero espera mal: hace `a.await` y después `b.await`. Mientras `a` espera, `b` ni siquiera empezó. Arréglalo para que las dos esperen a la vez.

## Lo que ya está hecho

`src/sim.rs` trae lo que usan los tests. No lo cambies.

- `esperar(vueltas)` es un futuro que devuelve `Pending` tantas veces como `vueltas` y después termina. Cada vez que devuelve `Pending`, avisa al `Waker` de que quiere otra vuelta.
- `Bitacora` guarda notas en orden, para ver qué tarea avanzó en cada momento.
- `ejecutar(futuro)` llama a `poll` hasta que el futuro termina y devuelve la salida y cuántas veces llamó. Si el futuro devuelve `Pending` sin que nadie haya avisado al `Waker`, se detiene con un pánico: ese futuro esperaría para siempre.

## Lo que hay que escribir

Cada vez que llamen a `poll` de `unir`:

1. llama a `poll` de `a`, si todavía no terminó;
2. después, llama a `poll` de `b`, si todavía no terminó;
3. si las dos terminaron, devuelve `Ready` con las dos salidas; si no, `Pending`.

Lo que ya viste en la clase alcanza: `pin!` para fijar cada futuro antes de llamar a su `poll`, y `poll_fn` para escribir el `poll` de `unir` con un closure. Guarda cada salida en un `Option` mientras esperas la otra.

Un futuro que ya devolvió `Ready` no se vuelve a llamar. Si lo llamas, entra en pánico.

## Cómo se comprueba

Guarda, o corre `cargo test`. Los tests unen tareas que anotan en la bitácora cada vez que avanzan. Con dos tareas de dos pasos, la bitácora tiene que quedar `a0, b0, a1, b1, a fin, b fin`: las dos avanzan en la misma vuelta. El `unir` del inicio da `a0, a1, a fin, b0, b1, b fin`.
