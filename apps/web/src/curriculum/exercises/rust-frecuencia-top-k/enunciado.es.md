# Las palabras que más se repiten

Una biblioteca guarda lo que la gente escribe en su buscador. Quieren saber qué palabras se buscan más, para ordenar las estanterías de novedades, y tener un índice por letra inicial. Vas a escribir las cuatro piezas, cada una con lo que viste en la unidad.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y guarda, o corre `cargo test`.

**`palabras(texto: &str) -> Vec<String>`** corta el texto en palabras y las pasa a minúsculas. Una palabra es un tramo de letras seguidas: todo lo que no es letra la corta, sean espacios, comas, signos o números.

- `texto.split(|c: char| !c.is_alphabetic())` corta en cada carácter que no es letra. Sí: `split` también acepta un closure que decide dónde cortar.
- Entre dos signos seguidos, como `, ` o `¡`, quedan pedazos vacíos. Quítalos.
- `to_lowercase()` pasa cada pedazo a minúsculas, también las letras con tilde: `Él` da `él`.

Escríbela como una sola cadena de iteradores.

**`frecuencias(palabras: &[String]) -> HashMap<String, usize>`** cuenta cuántas veces aparece cada palabra, con `entry`.

**`top_k(frecuencias: &HashMap<String, usize>, k: usize, minimo: usize) -> Vec<(String, usize)>`** devuelve las `k` palabras más frecuentes que tienen al menos `minimo` letras, cada una con su cuenta:

- de más a menos veces;
- si dos palabras empatan, en orden alfabético;
- si hay menos de `k`, todas las que haya.

Las letras se cuentan con `chars().count()`, no con `len()`: `año` tiene 3 letras y 4 bytes.

**`agrupar_por_inicial(palabras: &[String]) -> HashMap<char, Vec<String>>`** pone cada palabra en el grupo de su primera letra. Cada grupo va en orden alfabético y sin repetidas. `á` y `a` son iniciales distintas.

## Ejemplo

Con el texto `El mar, el sol y el cielo. ¡El mar otra vez! Sol, sal y mar.`:

| Llamada | Resultado |
|---|---|
| `palabras(texto)` | `el, mar, el, sol, y, el, cielo, el, mar, otra, vez, sol, sal, y, mar` |
| `frecuencias(…)` | `el` 4, `mar` 3, `sol` 2, `y` 2, y las demás 1 |
| `top_k(…, 3, 1)` | `(el, 4), (mar, 3), (sol, 2)` |
| `top_k(…, 4, 3)` | `(mar, 3), (sol, 2), (cielo, 1), (otra, 1)` |
| `agrupar_por_inicial(…)` | `s`: `sal, sol`; `e`: `el`; `m`: `mar`; y así con las demás |

En el primer `top_k`, `sol` y `y` empatan con 2: va `sol` porque va antes en el alfabeto.

## Casos que suelen fallar

- Un `HashMap` no tiene orden. Si ordenas solo por la cuenta, los empates salen en un orden distinto cada vez que corres los tests. El closure de `sort_by` tiene que desempatar.
- `sort_by` necesita todos los pares a la vez, así que aquí sí hace falta un `collect` antes de ordenar. Uno solo.
- El `minimo` lo decide quien llama. El closure que filtra lo usa sin recibirlo como parámetro: lo captura.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones. Cada grupo de tests lleva el nombre del concepto que prueba: si falla uno de `rust_closures_y_capturas`, vuelve a la clase de closures.
