# Un trie para autocompletar

Escribe un trie de palabras en minúsculas, sobre un `Vec<Nodo>`: cada nodo tiene `hijos: [Option<usize>; 26]`, una marca `fin`, y `cuantas`, el número de palabras que pasan por él. La raíz es el nodo 0.

- `insertar(p)`: devuelve `false` si ya estaba, sin cambiar nada de los contadores. Una palabra repetida no se cuenta dos veces.
- `contiene(p)`: solo es sí si el camino existe **y** tiene la marca.
- `con_prefijo(p)`: cuántas palabras empiezan por `p`, en O(L): baja y lee `cuantas`, sin recorrer lo que cuelga.
- `nodos()`: cuántos nodos hay, contando la raíz. Sirve para ver que los prefijos se comparten.

**Ejemplo.** Con `sal` y `sala`: `contiene("sa")` es no; `con_prefijo("sa")` es 2; `nodos()` es 5.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
