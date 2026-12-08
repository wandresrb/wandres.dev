# El orden de un grafo de módulos

Un sistema de build que usa módulos debe resolver esto antes de compilar. El programa no usa módulos de C++: aquí trabajas sobre el grafo.

Escribe en `src/solution.hpp` la clase `Grafo`:

1. **`modulo(nombre, importa)`:** declara un módulo y lo que importa. Si un módulo importa otro que no se declaró, ese cuenta como un módulo sin imports. Declarar dos veces el mismo módulo reemplaza sus imports.
2. **`orden()`:** los módulos en un orden válido de compilación, cada uno después de lo que importa, separados por un espacio. Si hay varios listos, va primero el menor en orden alfabético. Sin módulos: `-`.
3. **`tandas()`:** los módulos que se pueden compilar a la vez. La primera tanda son los que no importan nada; la siguiente, los que ya tienen todo listo, y así. Cada tanda va en orden alfabético y se separan con ` | `, por ejemplo `d | b c | a`.
4. **`recompila(m)`:** lo que se recompila si cambia la interfaz de `m`: `m` y todo lo que dependa de él, directa o indirectamente, en el mismo orden de `orden()`. Si `m` no existe: `-`.

Si hay un ciclo, las tres responden `ciclo`.

Con `protocolo` que importa `texto`, `red` que importa `protocolo` y `app` que importa `red` y `texto`, el orden es `texto protocolo red app`.

Los casos que se comprueban están en `tests/public.cpp`: léelo.
