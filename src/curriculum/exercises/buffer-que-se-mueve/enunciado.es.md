# Un búfer que se copia y se mueve

`src/memoria.hpp` es un `new` y `delete` que llevan la cuenta: `memoria::pide(n)` reserva `n` enteros a cero y `memoria::devuelve(p)` los libera. Devolver `nullptr` no hace nada. Devolver algo que no está reservado no libera nada y lo anota como inválido.

Escribe en `src/solution.hpp` la clase `Buffer`, dueña de un array de `int`:

- `explicit Buffer(std::size_t n)` reserva `n` enteros con `memoria::pide`.
- El destructor los devuelve con `memoria::devuelve`.
- **Copiar** reserva un bloque nuevo y copia los valores.
- **Mover** se queda con el bloque del origen y deja el origen con `size() == 0`. No reserva nada.
- Las dos asignaciones deben soltar lo que el destino tenía y funcionar si un objeto se asigna a sí mismo.
- `size()` y `operator[]`.

Además, un `std::vector<Buffer>` debe mover sus elementos al crecer, no copiarlos. Los tests lo comprueban añadiendo `n` búferes a un vector vacío y contando las reservas de memoria: debe haber exactamente `n`.

El código inicial compila y hace mal casi todo: el compilador le generó una copia que duplica el puntero. Córrelo y mira qué falla antes de empezar.

No cambies `src/memoria.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
