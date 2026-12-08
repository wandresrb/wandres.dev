# Una agenda de tareas

Escribe en `src/solution.hpp` la clase `Agenda`. Guarda tareas con un `id` único y una `prioridad`. Debe hacer tres cosas a la vez: buscar por `id`, atender la tarea más urgente y dar punteros que sigan vivos.

- `agrega(id, prioridad)`: añade la tarea. Si el `id` ya existe, cambia su prioridad.
- `quita(id)`: la quita. Devuelve si existía.
- `existe(id)`: pregunta, **sin añadir nada**.
- `tamano()`: cuántas hay.
- `siguiente()`: devuelve el `id` de mayor prioridad y lo quita. En un empate, el `id` menor. Si no hay ninguna, nada.
- `orden()`: los `id` en el orden en que se atenderían.
- `purga(umbral)`: quita las de prioridad menor que `umbral` y devuelve cuántas quitó.
- `busca(id)`: un puntero a la `Tarea`, o nulo. **Ese puntero sigue siendo válido mientras la tarea exista**, aunque se añadan miles de tareas. Si cambias su prioridad con `agrega`, el puntero ve el valor nuevo.

Agregar, quitar y atender deberían costar O(log n). Los tests no miden tiempos, pero sí el puntero: un programa que lo deje colgando se detiene con AddressSanitizer.

Pista: un solo contenedor no da todo esto.

Los tests están en `tests/public.cpp`: léelos para ver qué se espera de cada método.
