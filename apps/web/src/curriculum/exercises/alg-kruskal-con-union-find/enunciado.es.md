# Union-find y Kruskal

Una empresa de fibra tiene una lista de tramos posibles entre ciudades, cada uno con su costo. Quiere conectarlas todas gastando lo mínimo. Vas a escribir la estructura que decide si un tramo cierra un ciclo, y el algoritmo que la usa.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`UnionFind::new(n)`** crea `n` elementos, del 0 al `n − 1`, cada uno en su propio grupo, con rango 0.

**`find(&mut self, x) -> usize`** devuelve la raíz de `x` y aplica **compresión de caminos**: cada nodo del camino recorrido queda colgando directo de la raíz.

**`une(&mut self, a, b) -> bool`** busca las dos raíces con `find`. Si coinciden, devuelve `false`. Si no, las une **por rango** y devuelve `true`:

- la raíz de menor rango cuelga de la de mayor;
- si los rangos son iguales, la raíz de `b` cuelga de la raíz de `a`, y el rango de la raíz de `a` sube en 1.

**`padres(&self) -> &[usize]`** devuelve el array `padre`. Se compara tal cual, así que las reglas de arriba deciden el resultado.

**`kruskal(n, aristas: &[(usize, usize, i64)]) -> (i64, Vec<(usize, usize, i64)>)`** recibe aristas `(u, v, peso)`, siempre con `u < v`, en cualquier orden. Las revisa en orden de `(peso, u, v)`, acepta las que unen grupos distintos con `une` y devuelve el peso total y las aceptadas en orden de revisión. Si el grafo no es conexo, devuelve lo que pudo aceptar: un bosque.

## Ejemplos

Para `une` y `padres`, con 6 elementos:

| Operación | Resultado | `padre` después |
|---|---|---|
| `une(0, 2)` | `true` | `[0, 1, 0, 3, 4, 5]` |
| `une(1, 2)` | `true` | `[0, 0, 0, 3, 4, 5]` |
| `une(3, 4)` | `true` | `[0, 0, 0, 3, 3, 5]` |
| `une(4, 5)` | `true` | `[0, 0, 0, 3, 3, 3]` |
| `une(1, 3)` | `true` | `[0, 0, 0, 0, 3, 3]` |
| `une(3, 5)` | `false` | `[0, 0, 0, 0, 3, 0]` |

La última fila es la que suele fallar: no une nada, y aun así comprime.

Para `kruskal`, con las aristas `(0,1,4) (0,2,1) (1,2,2)` y `n = 3`, el resultado es peso 3 y aceptadas `(0,2,1) (1,2,2)`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Los pesos caben en `i32` y pueden ser negativos o repetirse. `n` llega hasta 2000.

Si falla, vuelve a la sección «Union-find: grupos que se juntan» del tema.
