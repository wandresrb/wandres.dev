# Colorear con un solucionador SAT

Una universidad debe poner exámenes en `k` franjas horarias. Dos materias con alumnos en común no pueden coincidir. Es colorear un grafo: cada materia es un vértice, cada conflicto una arista y cada franja un color. Con 3 franjas o más es NP-completo, así que nadie te dará un algoritmo rápido garantizado.

La salida profesional es reducir: **no escribes el buscador, escribes la traducción**. El archivo `tests/public.rs` ya trae un solucionador SAT pequeño. Tú conviertes el grafo en cláusulas, y conviertes la respuesta en colores.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

Una cláusula es un `Vec<i32>` con literales: `3` es la variable 3 y `-3` es su negación. Las variables se numeran desde 1.

**`variable(v, c, k) -> i32`** devuelve el número de la variable «el vértice `v` tiene el color `c`»: `v × k + c + 1`.

**`a_cnf(n, aristas, k) -> Vec<Vec<i32>>`** devuelve las tres familias de cláusulas del tema, y ninguna más:

- por cada vértice, una cláusula «al menos un color»;
- por cada vértice y cada par de colores `c < d`, una cláusula «no los dos»;
- por cada arista y cada color, una cláusula «no el mismo color».

El total es `n + n × k(k − 1)/2 + m × k` cláusulas. Se comprueba: es el costo de la transformación.

**`decodifica(modelo: &[bool], n, k) -> Vec<usize>`** traduce la respuesta. `modelo[x]` dice si la variable `x` es cierta (`modelo[0]` no se usa). Devuelve el color de cada vértice: el primer `c` con su variable cierta.

**`verifica(n, aristas, k, colores: &[usize]) -> bool`** es el verificador del certificado. Devuelve `true` si `colores` tiene `n` valores, todos menores que `k`, y ninguna arista une dos vértices del mismo color. No busca nada: recorre las aristas una vez. Ese contraste con `a_cnf` y el solucionador es lo que define NP.

## Ejemplos

| Grafo | `k` | Cláusulas | Variables | ¿Se puede? |
|---|---|---|---|---|
| Triángulo: `n = 3`, 3 aristas | 2 | 12 | 6 | no |
| Triángulo | 3 | 21 | 9 | sí |
| Dos vértices sin aristas: `n = 2` | 1 | 2 | 2 | sí |
| Una arista: `n = 2` | 1 | 3 | 2 | no |

`verifica(3, [(0,1),(1,2),(0,2)], 3, [0,1,2])` es `true`. Con `[0,1,0]` es `false`, por la arista `(0,2)`. Con `[0,1,3]` es `false`, porque 3 no es un color válido con `k = 3`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

`n` llega hasta 14, `k` hasta 4, y no hay aristas repetidas.

Si falla, vuelve a la sección «Reducir a SAT» del tema.
