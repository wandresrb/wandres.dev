# Un tablero de puntos

`Jugador` tiene `nombre`, `puntos` y `bono`, que es decimal. Escribe en `src/solution.hpp` estas funciones, con algoritmos de `<algorithm>` y `<numeric>` y lambdas. Evita los bucles a mano para buscar y ordenar.

- `mejores(v, k)`: los nombres de los `k` con más puntos. En un empate, primero el nombre menor. Si `k` es mayor que la lista, todos. No hace falta ordenarlo todo.
- `quita_menores(v, umbral)`: quita de verdad los de puntos menores que `umbral` y devuelve cuántos quitó.
- `cuantos_entre(v, a, b)`: cuántos tienen puntos entre `a` y `b`, **ambos incluidos**. Usa búsqueda binaria sobre los puntos ordenados.
- `distintos(v)`: los puntos sin repetir, de menor a mayor.
- `suma_bonos(v)`: la suma de los bonos, sin perder decimales.
- `cuenta_pares(v)`: cuántos tienen puntos pares, usando `std::for_each` y una lambda.
- `hace_contador(inicio, paso)`: devuelve una lambda. La primera llamada da `inicio`, la segunda `inicio + paso`, y así. Cada contador lleva su propia cuenta, y una copia sigue por su cuenta desde donde iba.

Los casos que se comprueban están en `tests/public.cpp`: léelo.
