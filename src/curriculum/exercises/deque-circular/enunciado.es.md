# Una deque sobre un anillo

Escribe una deque de enteros sobre un `Vec<i64>` usado como anillo. No uses `VecDeque`.

El `Vec` tiene siempre longitud igual a la capacidad; `inicio` y `longitud` dicen qué celdas valen. Una deque nueva tiene capacidad 4 e `inicio` 0.

- `frente(x)` y `atras(x)` agregan. Si está llena, primero crece al doble, **copiando en orden lógico** y con `inicio` en 0.
- `quitar_frente()` y `quitar_atras()` quitan, o devuelven `None` si está vacía.
- `leer(i)` lee la posición lógica `i`, o `None`.
- `inicio()` y `capacidad()` existen para comprobar tu anillo.

**Ejemplo.** En una deque nueva, `atras(1)`, `atras(2)`, `frente(3)` dejan `inicio = 3` y orden lógico 3, 1, 2. Con `atras(4)` y `atras(5)` se llena y crece: capacidad 8, `inicio` 0, y orden 3, 1, 2, 4, 5.

Todo con `rem_euclid` o sumando la capacidad antes del módulo: con `usize`, restar 1 a 0 revienta.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
