# De lista de aristas a CSR

Construye un grafo dirigido en formato CSR.

`construir(v, aristas)` recibe el número de vértices y una lista de pares `(origen, destino)` en cualquier orden. Debe dejar `inicio` y `destinos` con la regla del tema, usando **conteo y suma acumulada**, sin ordenar con `sort` toda la lista ni usar `Vec<Vec<_>>`:

1. Cuenta las salidas de cada vértice.
2. Convierte esos conteos en `inicio`.
3. Recorre las aristas y coloca cada destino en la siguiente posición libre de su vértice, en el orden en que llegan.

Luego:

- `vecinos(u)`: los destinos de `u`, en orden de llegada.
- `grado(u)`: `inicio[u + 1] − inicio[u]`.
- `hay_arista(u, v)`: recorre los vecinos de `u`.
- `entran(v)`: quién llega a `v`. No hay más remedio que mirar todo `destinos`: devuélvelos en orden de origen.

**Ejemplo.** Con 4 vértices y aristas `0→1`, `0→2`, `2→0`, `2→3`: `inicio` es `[0, 2, 2, 4, 4]` y `destinos`, `[1, 2, 0, 3]`. El vértice 1 tiene grado 0.

La sesión agrupa: `arista a b` acumula, y `fija v` construye.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
