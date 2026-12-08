# Un semáforo con un estado nuevo

Este proyecto no compila. Al guardar, la app lo compila con el Rust de tu máquina y te muestra los errores de `rustc`.

`src/lib.rs` tiene un `enum Semaforo` con sus colores y dos métodos que hacen `match` sobre él:

- `siguiente` dice qué color viene después: rojo, verde, amarillo y otra vez rojo.
- `puede_pasar` dice si un carro puede cruzar con ese color.

De noche, el semáforo deja de cambiar y se queda en amarillo intermitente. Alguien ya agregó la variante `Intermitente` al `enum`, y ahí se rompió todo: hay `match` que no la cubren.

Lee los errores E0004. Cada uno señala un `match` y dice qué variante le falta. Agrega en cada uno la rama de `Intermitente`, con estas reglas:

- Cuando termina la noche, el intermitente pasa a `Rojo`.
- Con intermitente se puede pasar, con cuidado: `puede_pasar` devuelve `true`.

No uses `_`. Si mañana llega otra variante, quieres que el compilador te vuelva a mostrar estos dos `match`.

`#[derive(Debug, PartialEq, Clone, Copy)]` le pide al compilador que escriba por ti el código para imprimir, comparar y copiar un `Semaforo`. Por `Copy`, los métodos que reciben `self` copian el semáforo en lugar de llevárselo, como pasa con un número.

Cuando compile, la app corre los tests de `tests/public.rs`.
