# Una tabla plana y una matriz

Escribe en `src/solution.hpp` dos clases pequeñas, a mano, con las ideas de C++23 del tema. La norma ya trae `std::flat_map` y `std::mdspan`: aquí escribes su versión mínima para ver qué hacen por dentro.

**`Tabla`** es un diccionario de texto a `std::vector<int>` sobre dos vectores paralelos, como `std::flat_map`:

- `claves_` está siempre ordenado, y `valores_[i]` es el valor de `claves_[i]`.
- `crea(k)` inserta en su sitio, con `std::ranges::lower_bound`. Si `k` ya está, no hace nada.
- `en(k)` devuelve el valor de una clave que existe. Es **un solo método con deducing this**: con un objeto normal devuelve `std::vector<int>&`, con uno `const` devuelve `const std::vector<int>&`, y con `std::move(t).en(k)` devuelve `std::vector<int>&&`, para que quien lo reciba pueda mover.

Recuerda lo que dice el tema sobre `operator[]`: `std::forward` no basta.

**`Matriz`** guarda sus datos por filas en un `std::vector<int>`:

- `operator[](f, c)` recibe dos índices, y hay una versión para escribir y otra `const` para leer.
- `datos()` devuelve el vector tal como está en memoria.

Con 2 filas y 3 columnas, `m[1, 0]` es `datos()[3]`.

Los casos que se comprueban están en `tests/public.cpp`: léelo.
