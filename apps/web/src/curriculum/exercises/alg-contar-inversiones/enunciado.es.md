# Cuenta las inversiones

Dos personas ordenan la misma lista de películas. Para saber cuánto se parecen sus gustos, numeras las películas según la primera y escribes el orden de la segunda. Cada par que quedó al revés es un desacuerdo. Con una lista de un millón no se pueden mirar todos los pares: hay que partir y mezclar.

Una **inversión** es un par de posiciones `i < j` con `a[i] > a[j]`. Si dos valores son iguales, no forman inversión.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`inversiones(a: &[i64]) -> u64`** cuenta las inversiones de `a`. Usa el algoritmo del tema: parte en `m = ⌊n / 2⌋`, resuelve cada mitad y cuenta las cruzadas mientras mezclas. El resultado puede pasar de 2³².

**`cruzadas(a: &[i64]) -> u64`** cuenta solo las inversiones con una posición en `a[..m]` y la otra en `a[m..]`, con `m = ⌊n / 2⌋`. Es lo que aporta la mezcla de arriba. Con menos de dos valores devuelve 0.

## Ejemplos

| `a` | `inversiones` | `cruzadas` | Por qué |
|---|---|---|---|
| `[5, 2, 6, 1, 3, 4]` | 8 | 7 | el ejemplo del tema |
| `[4, 1, 3, 2, 5]` | 4 | 2 | izquierda `[4, 1]`, derecha `[3, 2, 5]` |
| `[1, 2, 3]` | 0 | 0 | ya está ordenado |
| `[3, 2, 1]` | 3 | 2 | izquierda `[3]`, derecha `[2, 1]` |
| `[2, 2]` | 0 | 0 | los iguales no cuentan |
| `[7]` | 0 | 0 | un solo valor |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Puede venir una línea sin valores: el array vacío tiene 0 de las dos. La prueba grande usa arrays con repetidos y hasta 2000 valores, y todo se calcula sin medir tiempo.

Si falla, vuelve a la sección «Contar inversiones: dónde está el trabajo de combinar» del tema.
