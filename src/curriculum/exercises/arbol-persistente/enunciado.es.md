# Un árbol con versiones

Escribe un árbol de búsqueda persistente, sin balancear, con nodos `Rc<Nodo>`. Un `Rc` permite que dos raíces apunten al mismo nodo.

Los nodos **nunca se modifican**. La versión 0 es el árbol vacío.

- `insertar(k)`: crea una versión nueva a partir de la **última**, copiando el camino hasta donde va `k`, y devuelve su número. Si la clave ya estaba, la versión nueva es igual a la anterior y no se crea ningún nodo.
- `contiene(v, k)` y `orden(v)`: leen la versión `v`.
- `creados()`: cuántos nodos se han creado en total. Es lo que demuestra que no copias todo.

**Ejemplo.** Insertar 8, 3, 10, 1: versiones 1 a 4, y 1 + 2 + 2 + 3 = 8 nodos creados. La versión 2 sigue teniendo solo 3 y 8.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
