# Descargas con límite

Un programa tiene que bajar una lista de archivos. Uno detrás de otro tarda la suma de todos. Todos a la vez tarda lo que el más lento, pero abre una conexión por archivo, y con mil archivos el servidor deja de contestar. Lo que se hace en la práctica está entre los dos: a lo sumo unos cuantos a la vez.

Vas a escribir las tres formas y a medir cuánto tarda cada una.

## Lo que ya está hecho

`src/sim.rs` simula la red con un reloj de mentira. No lo cambies.

- `red.descargar(ruta)` devuelve un futuro, `Descarga`, que termina con `Ok(bytes)` o con `Err(Fallo::NoExiste(ruta))`. Cada archivo tarda unas unidades de tiempo; una ruta que no existe tarda 1.
- Una descarga empieza la primera vez que alguien llama a su `poll`, no al crearla. Mientras no termina, devuelve `Pending` y deja su `Waker` en el reloj.
- `ejecutar(&red, futuro)` es el ejecutor: llama a `poll` y, cuando el futuro devuelve `Pending`, adelanta el reloj hasta la próxima descarga que termina y despierta a quien la espera. Si el futuro devuelve `Pending` y nadie lo va a despertar, se detiene con un pánico.
- Al final, `red.reloj()` dice cuánto tiempo pasó y `red.maximo_en_vuelo()` cuántas descargas hubo a la vez como máximo.

`Descarga` no se mueve por dentro, así que se puede llamar a su `poll` con `Pin::new(&mut descarga)`, sin `pin!` ni `Box::pin`.

## Lo que hay que escribir

En `src/lib.rs`, las tres funciones devuelven un resultado por ruta, **en el orden de la lista**, aunque las descargas terminen en otro orden. Un fallo no detiene a las demás.

**`en_orden(red, rutas)`** descarga una ruta detrás de otra.

**`todas_a_la_vez(red, rutas)`** empieza todas las descargas en la misma vuelta y espera a que terminen todas. Es el `unir` del ejercicio anterior, pero con una lista.

**`con_limite(red, rutas, limite)`** nunca tiene más de `limite` descargas en vuelo. Empieza con las primeras `limite` de la lista y, **en cuanto termina una, empieza la siguiente de la lista en la misma vuelta**. Un `limite` de 0 cuenta como 1.

## Ejemplo

Con `/a` que tarda 3, `/b` 1, `/c` 1 y `/d` 3:

| Llamada | Tiempo | Máximo a la vez |
|---|---|---|
| `en_orden` | 3 + 1 + 1 + 3 = 8 | 1 |
| `todas_a_la_vez` | 3 | 4 |
| `con_limite(…, 2)` | 5 | 2 |

Con límite 2: en 0 empiezan `/a` y `/b`. En 1 termina `/b` y empieza `/c`. En 2 termina `/c` y empieza `/d`. En 3 termina `/a`, y en 5 termina `/d`.

## Casos que suelen fallar

- **Esperar por tandas.** Empezar 2, esperar a que terminen las 2 y empezar otras 2 da 6 en el ejemplo, no 5: mientras `/a` tarda, el hueco de `/b` queda vacío.
- **Crear sin llamar a `poll`.** Una descarga empieza en su primer `poll`. Si la agregas a las que están en vuelo y devuelves `Pending` sin llamarla, empieza tarde, o nadie la despierta nunca.
- **Volver a llamar a una que terminó.** `poll` de una descarga que ya devolvió `Ready` entra en pánico. Sácala de las que están en vuelo.
- **Bloquear.** Llamar a `ejecutar` dentro de tus funciones espera en el sitio: las demás descargas no avanzan mientras tanto.

## Cómo se comprueba

Guarda, o corre `cargo test`. Los tests miran los resultados, `red.reloj()` y `red.maximo_en_vuelo()`. Los de `rust_future_y_poll` prueban `en_orden`; si fallan, vuelve a la clase de `Future` y `poll`. Los de `rust_ejecutor_y_await` prueban las otras dos; si fallan, vuelve a la clase de ejecutores.
