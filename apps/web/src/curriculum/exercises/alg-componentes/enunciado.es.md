# Las piezas de una red

Tras una avería, un centro de datos quiere saber en cuántas partes quedó dividida su red y a cuál pertenece cada máquina. Un cable conecta en los dos sentidos. Una máquina sin cables también es una parte.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`componentes(n: usize, aristas: &[(usize, usize)]) -> Piezas`** recibe `n` vértices, de `0` a `n − 1`, y las aristas **no dirigidas**. Devuelve:

- `arranques`: los vértices desde los que empezó un recorrido, en orden creciente: el primer vértice sin marcar, luego el siguiente sin marcar, y así;
- `comp`: para cada vértice, el número de su componente, contando desde 0 en el orden de los arranques.

Usa un solo array de marcas, sin reiniciarlo: el total debe ser O(V + E). Un grafo puede tener hasta miles de vértices en cadena, así que conviene una pila propia en lugar de recursión.

## Ejemplos

Nueve vértices con aristas 0-1, 1-2, 3-4, 6-7, 7-8, 6-8:

| Consulta | Respuesta |
|---|---|
| `cuantas` | `4` |
| `arranques` | `0 3 5 6` |
| `comp 2` | `0` |
| `comp 5` | `2` |
| `juntos 6 8` | `si` |
| `juntos 2 3` | `no` |

Sin aristas, con `n = 3`, hay 3 componentes y los arranques son `0 1 2`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Separar un grafo en piezas» del tema.
