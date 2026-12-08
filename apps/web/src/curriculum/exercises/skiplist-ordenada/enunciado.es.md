# Escribe una skiplist

Escribe una skiplist de enteros. Para que las pruebas sean reproducibles, la altura no la decide una moneda tuya: la recibe `insertar`.

- La cabecera es un nodo con 16 niveles.
- `insertar(k, a)`: un nodo con `a + 1` niveles (`a` entre 0 y 15). Si la clave ya está, devuelve `false`.
- `contiene(k)`: empieza en el nivel más alto de la cabecera; avanza mientras el siguiente sea menor o igual que `k`; baja. Cada avance suma 1 a `pasos`, y bajar no suma.
- `orden()`: sigue el nivel 0.

Nodos sobre un `Vec`, con `siguiente: Vec<Option<usize>>`.

**Ejemplo.** Con 5 en altura 0, 10 en altura 1, 30 en altura 2 y 50 en altura 1: `contiene(50)` hace 2 pasos: al 30, y al 50.

La sesión también tiene `moneda n`, que inserta `n` claves con alturas de una moneda real con semilla fija. Con 1024 claves, `contiene` tarda decenas de pasos, y no centenares.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
