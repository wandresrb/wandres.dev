# Una macro vec mínima

`vec!` arma un `Vec` de dos maneras: con una lista, `vec![3, 1, 2]`, o con un valor repetido, `vec![0; 4]`. Vas a escribir tu propia versión, `mi_vec!`, sin usar `vec!`.

`src/lib.rs` ya tiene `mi_vec!` con `#[macro_export]`, para que otro crate pueda usarla, pero con una sola regla que acepta cualquier cosa y devuelve un `Vec` vacío. Por eso compila, y por eso fallan casi todos los tests.

## Las dos formas

**Una lista**, separada por comas, con una coma final opcional:

| Llamada | Resultado |
|---|---|
| `mi_vec![]` | `[]` |
| `mi_vec![7]` | `[7]` |
| `mi_vec![3, 1, 2]` | `[3, 1, 2]` |
| `mi_vec!["uno", "dos",]` | `["uno", "dos"]` |

Cada elemento se evalúa una vez, en el orden en que está escrito.

**Un valor repetido**, `mi_vec![valor; n]`, da un `Vec` con `n` copias de `valor`:

| Llamada | Resultado |
|---|---|
| `mi_vec![0; 4]` | `[0, 0, 0, 0]` |
| `mi_vec![String::from("ja"); 3]` | `["ja", "ja", "ja"]` |
| `mi_vec![String::from("nada"); 0]` | `[]` |

`valor` y `n` pueden ser expresiones, como `filas + 1`. `valor` se evalúa **una sola vez**, aunque `n` sea 3: las copias salen de `clone()`.

## Lo que hay que escribir

Cambia la regla de `mi_vec!` por dos reglas, una por forma:

- La lista usa una repetición, `$( ... ),*`, y en la expansión un `push` por cada elemento. `$(,)?` acepta una coma final.
- El valor repetido captura dos expresiones separadas por `;`. Antes del bucle, guarda el valor en una variable; dentro, empuja un `clone()`.

Si en el bucle escribes `$valor` directamente, la expresión se pega dentro del bucle y se evalúa una vez por vuelta. El test `el_valor_repetido_se_evalua_una_vez` lo atrapa.

## Cómo se comprueba

`tests/public.rs` es otro crate: importa tu macro con `use practice::mi_vec;`, la llama con cada forma y compara el `Vec` que sale con el esperado. Guarda y la app los corre.

Si falla, vuelve a la sección «macro_rules!: código que escribe código» de la clase «Tests y macros».
