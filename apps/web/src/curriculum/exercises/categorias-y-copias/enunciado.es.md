# Sobrecargas que distinguen quién muere

`src/rastro.hpp` trae `Rastro`, un tipo que cuenta sus copias y movimientos en `contador()`. Escribe en `src/solution.hpp`:

1. **`que_es`, con tres sobrecargas:** `que_es(Rastro&)` devuelve `"lvalue"`, `que_es(const Rastro&)` devuelve `"const"` y `que_es(Rastro&&)` devuelve `"rvalue"`.
2. **`pasa(Rastro&& r)`:** devuelve lo que dice `que_es` al recibir `r` como rvalue. Recuerda qué es `r` dentro de la función.
3. **`Almacen::poner`, con dos sobrecargas:** con un `const Rastro&` copia al vector, y con un `Rastro&&` debe entrar sin ninguna copia.
4. **`crea(v)`:** devuelve un `Rastro` con valor `v`, sin copias ni movimientos.
5. **`mayor(a, b)`:** recibe dos `const Rastro&` y devuelve el de mayor valor. Los tests la llaman con dos temporales y guarda el resultado en una referencia. El programa corre con AddressSanitizer: no puede quedar nada colgante.

No hace falta escribir ningún constructor de movimiento: `Rastro` ya lo tiene. No cambies `src/rastro.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
