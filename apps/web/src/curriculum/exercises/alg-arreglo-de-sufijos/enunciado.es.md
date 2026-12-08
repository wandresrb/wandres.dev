# Arreglo de sufijos

Un equipo de documentación tiene un texto que cambia una vez al día y recibe miles de búsquedas por minuto. Quieren saber cuántas veces aparece cada término sin recorrer todo el texto en cada consulta. Vas a preparar el texto una vez y responder cada búsqueda con dos búsquedas binarias.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. Los textos son de letras ASCII: trabaja con `as_bytes()`, y compara como bytes.

**`construir(t: &str) -> Vec<usize>`** devuelve el arreglo de sufijos: las posiciones de inicio de todos los sufijos de `t`, en orden alfabético de los sufijos. Un sufijo que es prefijo de otro va antes. El método del doblado del tema es el recomendado, pero con estos tamaños también vale ordenar los sufijos.

**`contar(t: &str, arreglo: &[usize], p: &str) -> usize`** devuelve cuántas veces aparece `p` en `t`, solapes incluidos. Usa **dos búsquedas binarias** sobre `arreglo`:

- la primera posición cuyo sufijo, recortado a las primeras `m` letras, sea mayor o igual que `p`;
- la primera posición cuyo sufijo, recortado igual, sea mayor que `p`.

La resta es la respuesta. No recorras el texto ni el arreglo entero, y no uses `str::matches`.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `construir("banana")` | `[5, 3, 1, 0, 4, 2]` |
| `construir("cacao")` | `[1, 3, 0, 2, 4]` |
| `contar("banana", …, "ana")` | 2 |
| `contar("banana", …, "nab")` | 0 |
| `contar("mississippi", …, "issi")` | 2 |
| `contar("mississippi", …, "i")` | 4 |
| `contar("abracadabra", …, "abra")` | 2 |
| `contar("abc", …, "abcd")` | 0 |

## Casos que suelen fallar

- Si comparas el sufijo entero con `p`, el sufijo `ana` y el `anana` caen a lados distintos: hay que recortar.
- Una sola búsqueda binaria dice si existe, no cuántas veces.
- Un patrón más largo que un sufijo no coincide con él, aunque el sufijo sea un prefijo del patrón.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

El texto llega hasta 3000 letras.

Si falla, vuelve a la sección «El arreglo de sufijos» del tema.
