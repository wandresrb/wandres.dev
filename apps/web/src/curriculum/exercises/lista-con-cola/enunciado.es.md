# Una lista con cabeza y cola

Escribe una lista enlazada simple sobre un `Vec<Nodo>`: cada nodo guarda su valor y el índice del siguiente, y los enlaces son `Option<usize>`. En Rust esto evita pelear con el dueño de cada nodo y mantiene la idea intacta.

Invariante: `cola` es el último nodo, o `None` si la lista está vacía.

- `al_inicio(x)` y `al_final(x)`: en O(1). `al_final` no recorre.
- `quitar_inicio()`: devuelve el primer valor. Al quitar el último nodo que queda, `cabeza` y `cola` deben quedar en `None`.
- `insertar_tras(v, x)`: busca el primer nodo con valor `v` recorriendo desde la cabeza e inserta `x` detrás. Si `v` no está, devuelve `false`. Si inserta detrás del último, `cola` debe moverse.
- `valores()`: los valores en orden, recorriendo los enlaces.
- `ultimo()`: el valor de `cola`, o `None`.

**Ejemplo.** `al_final(1)`, `al_final(2)`, `insertar_tras(2, 3)`, `al_final(4)` deja `[1, 2, 3, 4]`, con último 4.

Los nodos quitados pueden quedarse en el `Vec`: no los reutilices.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
