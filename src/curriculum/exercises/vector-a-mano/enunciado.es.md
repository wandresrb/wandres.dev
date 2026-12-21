# Escribe un vector dinámico

Escribe a mano lo que hace `Vec`. El bloque es un `Box<[i64]>`: tiene un tamaño fijo, así que para crecer hay que crear otro. No uses `Vec` para los datos ni `resize`.

- Un vector nuevo tiene capacidad 0 y ningún bloque útil.
- `agregar(x)`: si `longitud = capacidad`, realoca: reserva un bloque con la capacidad nueva, copia los valores, y sustituye el viejo. La capacidad nueva es 1 si era 0, y el doble en otro caso. Después escribe `x`.
- `leer(i)`: el valor, o `None` si `i ≥ longitud`.
- `capacidad()`, `longitud()` y `copias()`: las copias acumuladas, contando cada valor que pasa de un bloque a otro.

**Ejemplo.** Tras agregar 5 valores: capacidad 8 y 7 copias (1 + 2 + 4).

La sesión también pide `reserva n`: si `n > capacidad`, realoca a capacidad exactamente `n`. Si no, no hace nada. Sirve para ver que reservar a tiempo evita copias: con `reserva 1000` y 1000 `agregar`, las copias son 0.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
