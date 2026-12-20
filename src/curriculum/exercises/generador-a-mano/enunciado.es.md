# Un generador escrito a mano

`std::generator` es de C++23, pero libc++ todavía no lo trae. Aquí lo escribes tú.

En `src/solution.hpp`:

1. **`Generador<T>`:** dueño del marco. Se puede mover y no se puede copiar, y su destructor destruye el marco. `siguiente()` retoma la corrutina y devuelve verdadero si entregó un valor nuevo. `actual()` devuelve ese valor. Elige bien qué devuelven `initial_suspend` y `final_suspend`: el generador no corre nada hasta el primer `siguiente()`, y `done()` debe poder preguntarse al terminar.
2. **`rango(a, b)`:** entrega `a`, `a + 1`, ..., `b - 1`. Lleva un `Testigo` local.
3. **`fibonacci()`:** entrega 0, 1, 1, 2, 3, 5, ... sin fin. Lleva un `Testigo` local.
4. **`letras(s)`:** entrega cada letra de `s`. Los tests pasan una variable local que muere mientras el generador sigue vivo: piensa cómo debe recibirla.
5. **`Ceder`:** un awaiter que se detiene siempre y se pone al final de la cola de `plan`.

Con `rango(3, 6)`, tres `siguiente()` dan 3, 4 y 5, y el cuarto da falso. Con dos tareas de 2 y 3 pasos, la salida es `a1 b1 a2 b2 b3`.

`Testigo` cuenta objetos vivos: si sueltas un generador a medias y el contador no baja, el marco no se destruyó.

No cambies `src/fijo.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
