# Escribe el min-heap

Escribe un min-heap de enteros sobre un array: una cola donde `pop` siempre devuelve el menor.

- `push(v)`: escribe `v` al final y súbelo mientras sea menor que su padre.
- `pop()`: devuelve el menor, o nada si está vacío. El último valor pasa a la raíz, y baja intercambiándose con el **menor** de sus hijos mientras sea mayor que él.
- `len()`: cuántos valores hay.

Los hijos de la posición `i` están en `2i + 1` y `2i + 2`; el padre, en `⌊(i − 1)/2⌋`. El invariante es que cada padre es menor o igual que sus hijos.

**Ejemplo.** `push(5)`, `push(3)`, `pop()` devuelve 3; `push(4)`, `push(1)`, `pop()` devuelve 1; `len()` es 2.

**Restricciones.** En Rust, sobre `Vec<i32>`, sin `BinaryHeap`. Tu código debe funcionar con `i32::MIN`, `i32::MAX`, valores repetidos y el heap vacío.

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.
