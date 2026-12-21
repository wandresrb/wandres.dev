# El carrito que no cuadra

Este carrito lo escribió otra persona. Guarda los precios en un array y un `total` para no sumar cada vez. Su invariante es:

```text
total = suma de precios
```

Hay **dos** operaciones que lo rompen. El código compila y casi todas las pruebas de la demo pasan. Tu trabajo no es reescribirlo: es encontrar las líneas que faltan.

Las operaciones:

- `agregar(p)` añade un precio al final.
- `quitar(i)` borra el precio de la posición `i` y lo devuelve, o `None` si no existe.
- `descuento(i, nuevo)` cambia el precio de la posición `i` por `nuevo`. Si `i` no existe, no hace nada.
- `total()` devuelve el total guardado, **sin sumar**.

**Método.** Revisa una operación cada vez con la pregunta del tema: si el invariante vale antes, ¿vale después? `cuadra` en la sesión compara `total` con la suma real y te dice `ok` o `roto`: úsala para ver cuándo se rompe en los casos de ejemplo.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
