# Una pila genérica

`src/rastro.hpp` trae `Rastro`, un tipo con un nombre que cuenta cada copia y cada movimiento, y `Caja`, que guarda un `Rastro`. Escribe en `src/solution.hpp`:

**La plantilla `Pila<T>`**, sobre un `std::vector<T>`:

- El constructor llama a `datos_.reserve(16)`, para que crecer no cuente movimientos. Los tests nunca meten más de 16 elementos.
- `creadas()` es una función `static`: dice cuántas `Pila<T>` se han creado **de ese `T`**. `Pila<int>` y `Pila<std::string>` llevan cuentas separadas. `reinicia_creadas()` la pone a cero.
- `push(const T&)` copia y `push(T&&)` mueve.
- `emplace(args...)` construye el elemento dentro del vector, reenviando los argumentos con `std::forward`. No crea ningún `T` temporal, y devuelve una referencia al elemento.
- `pop()` saca el último elemento y lo devuelve, moviéndolo. `tam()` dice cuántos hay.

**La plantilla de función `fabrica<T>(args...)`**, que construye un `T` con esos argumentos y lo devuelve. Un lvalue debe llegar como lvalue, y un rvalue como rvalue. `fabrica<Caja>(r)` copia `r` y lo deja intacto. `fabrica<Caja>(Rastro("x"))` no copia nada.

No cambies `src/rastro.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
