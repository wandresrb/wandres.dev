# Un vector que no pide memoria

`std::inplace_vector` es de C++26 y Apple clang 21 aún no lo tiene. Lo escribes a mano, en C++23, para ver qué hace: guardar los elementos dentro del propio objeto.

`EnSitio<T, N>` tiene `N` posiciones de memoria cruda. Un elemento existe desde que se construye hasta que se destruye, y la memoria sigue ahí antes y después.

Completa `src/solution.hpp`:

- `push_back(v)`: si está lleno, lanza `std::bad_alloc`. Si no, construye con `std::construct_at` en la primera posición libre y devuelve una referencia al elemento.
- `try_push_back(v)`: como `push_back`, pero si está lleno devuelve `nullptr` y no hace nada. El tipo real devuelve `optional<T&>`, que aún no compila aquí.
- `pop_back()`: destruye el último con `std::destroy_at`.
- `erase(i)`: corre hacia la izquierda los elementos que siguen, con asignación por movimiento, y destruye el último, que queda sobrando.
- `clear()` y el destructor: destruyen todos los elementos.

Los tests usan `T = Rastro`, un tipo que cuenta cuántos objetos hay vivos. Si asignas sobre memoria sin construir, o bajas el tamaño sin destruir, la cuenta no cuadra aunque los valores parezcan bien.

No cambies `src/rastro.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
