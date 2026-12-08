# Un almacén clave-valor LSM

Vas a escribir el corazón de un almacén clave-valor. Todo vive en memoria, pero respeta las reglas del disco: una SSTable nunca se modifica.

- La **memtable** es un `BTreeMap<i64, Option<i64>>`: `None` es una lápida.
- Una **SSTable** es un `Vec<(i64, Option<i64>)>` ordenado por clave.
- `poner(k, v)` y `borrar(k)` solo tocan la memtable. Cuando tiene **4 entradas**, se vuelca sola.
- `volcar()` convierte la memtable en una SSTable nueva, la más reciente, y la vacía. Si está vacía, no hace nada.
- `leer(k)`: memtable; luego SSTable de la más nueva a la más vieja, con búsqueda binaria. La primera aparición gana: una lápida responde `None`.
- `compactar()`: vuelca, y mezcla todas las SSTable en una, quedándose con la versión más nueva de cada clave y **sin lápidas**.
- `sstables()`: cuántas hay.
- `sitios(k)`: cuántos sitios mira una lectura, contando la memtable.

**Ejemplo.** `poner(1, 10)`, `volcar()`, `poner(1, 20)`, `borrar(2)`: `leer(1)` da 20. `sitios(9)` da 2. Tras `compactar()`, una sola SSTable con la clave 1.

Si guardaste este proyecto de la ruta, esta es la base de tu almacén clave-valor.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
