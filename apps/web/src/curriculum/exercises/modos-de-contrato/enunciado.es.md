# Las cuatro semánticas, a mano

Ningún compilador del perfil tiene contratos, así que vas a construir sus reglas en C++23. `src/contrato.hpp` trae los tipos. Terminar el programa de verdad cortaría la prueba, así que aquí **terminar** significa lanzar `Terminacion`. Escribe en `src/solution.hpp`:

1. **`comprueba(s, tipo, texto, manejador, predicado)`:** aplica la tabla de la clase.
   - `ignore` no evalúa el predicado ni hace nada más.
   - `observe` lo evalúa. Si da falso, llama al manejador y sigue.
   - `enforce` lo evalúa. Si da falso, llama al manejador y termina.
   - `quick_enforce` lo evalúa. Si da falso, termina sin llamar al manejador.

   Si evaluar el predicado lanza una excepción, cuenta como incumplido, y `por_excepcion` de la `Violacion` es verdadero.
2. **`Pila`:** guarda enteros, con capacidad `kCapacidad`. Recibe una semántica y un manejador.
   - `poner(x)` tiene la precondición `no-llena` y `sacar()` tiene `no-vacia`, las dos de tipo `Tipo::pre`.
   - Si el programa sigue con `sacar` sobre una pila vacía, devuelve `-1` sin tocar nada. En un programa real ahí habría comportamiento indefinido.
   - Si sigue con `poner` sobre una pila llena, no guarda nada.
3. **`Pila::leer(i)`:** es una precondición **endurecida**, de nombre `en-rango`: `i < tam()`. Se comprueba siempre con `quick_enforce`, sea cual sea la semántica de la pila, porque una precondición endurecida usa una semántica terminal.

Con `observe`, `sacar` sobre una pila vacía llama una vez al manejador y devuelve `-1`. Con `ignore`, devuelve `-1` y el manejador no se entera.

Edita `src/solution.hpp`. No cambies `src/contrato.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
