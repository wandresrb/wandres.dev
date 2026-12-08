# Restringe una API

`src/tipos.hpp` trae tipos de prueba. Algunos encajan en un concepto y otros casi. Escribe en `src/solution.hpp`:

**Cuatro conceptos**

- `Ordenable<T>`: `a < b` compila sobre dos `const T` y su resultado se convierte en `bool`. Exige solo eso: `SoloMenor` no tiene `==` y debe cumplirlo; `Vacio` tiene un `<` que devuelve `void` y no debe cumplirlo.
- `Entero<T>`: tipo entero que no sea `bool`.
- `Numero<T>`: un `Entero` o de coma flotante.
- `Contenedor<C>`: tiene `value_type`, `begin()`, `end()` y un `size()` que se convierte en `std::size_t`, todo sobre un `const C`. `CasiLista` tiene `size()`, pero no se puede recorrer.

**`menor(a, b)`**, restringida con `Ordenable`, usando solo `<`. Si son equivalentes, devuelve `a`.

**`describe(x)`**, con cuatro versiones: `"entero"`, `"numero"`, `"contenedor"` y `"otro"`. Cada tipo cae en la más restringida que le corresponda. Recuerda de qué depende que dos conceptos se puedan ordenar.

**`cuanto(x)`**, una sola función: devuelve `x.size()` si esa expresión es válida, y `1` si no. Usa `if constexpr`.

No cambies `src/tipos.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
