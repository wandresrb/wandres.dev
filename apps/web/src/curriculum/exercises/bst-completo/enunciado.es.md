# Un árbol de búsqueda con borrado

Escribe un árbol binario de búsqueda de enteros con `Option<Box<Nodo>>`. Es un conjunto: no guarda repetidos.

- `insertar(x)`: devuelve `false` si ya estaba.
- `contiene(x)`.
- `borrar(x)`: devuelve `false` si no estaba. Tres casos: sin hijos, con uno, con dos. Con dos hijos usa el **sucesor**: el mínimo del subárbol derecho. Copia su clave y borra el sucesor de su sitio.
- `en_orden()`: las claves ordenadas.
- `altura()`: enlaces de la raíz a la hoja más lejana; 0 con un nodo y −1 con el árbol vacío.

La sesión te deja ver la forma, no solo el orden: `altura` y `raiz`. Tras insertar 8, 3, 12, 10, 11 y borrar 8, la raíz debe ser 10 y el en orden 3, 10, 11, 12.

**Pista.** En Rust es cómodo escribir `borrar` como una función recursiva que recibe `Option<Box<Nodo>>` y devuelve el subárbol nuevo.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
