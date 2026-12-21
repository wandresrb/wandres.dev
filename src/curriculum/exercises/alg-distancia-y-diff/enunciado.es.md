# Escribe la distancia y el diff

Vas a escribir el corazón de un `diff`: dado un texto viejo y uno nuevo, cuántos cambios los separan y cuáles son.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn distancia(a: &[u8], b: &[u8]) -> usize
pub fn diff(a: &[u8], b: &[u8]) -> Vec<Op>
```

`distancia` devuelve el menor número de inserciones, borrados y sustituciones que convierte `a` en `b`. Cada una cuesta 1 y copiar no cuesta nada. Usa la tabla de prefijos del tema: `d[i][j]` es la distancia entre los primeros `i` caracteres de `a` y los primeros `j` de `b`. Las cadenas pueden estar vacías.

`diff` devuelve las operaciones de izquierda a derecha. `Op` ya está definido en `src/lib.rs`.

## La preferencia, que fija un solo diff

Se sube desde `d[n][m]` hasta `d[0][0]`. En cada celda se elige la primera opción que se cumpla:

1. **Copiar** si `i > 0`, `j > 0`, los caracteres `a[i − 1]` y `b[j − 1]` son iguales y `d[i][j] = d[i − 1][j − 1]`.
2. **Sustituir** si `i > 0`, `j > 0` y `d[i][j] = d[i − 1][j − 1] + 1`.
3. **Borrar** si `i > 0` y `d[i][j] = d[i − 1][j] + 1`.
4. **Insertar** en cualquier otro caso.

## Ejemplos

| `a` | `b` | Distancia | Diff |
|---|---|---|---|
| `casa` | `asas` | 2 | `b:c c:a c:s c:a i:s` |
| `marco` | `arco` | 1 | `b:m c:a c:r c:c c:o` |
| `sol` | `sal` | 1 | `c:s s:o:a c:l` |
| `cantar` | `encanto` | 4 | `i:e i:n c:c c:a c:n c:t b:a s:r:o` |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

La cadena vacía se escribe `-`. En `diff`, cada operación se escribe `c:x` (copiar), `s:x:y` (sustituir `x` por `y`), `b:x` (borrar) o `i:y` (insertar); si no hay ninguna, la respuesta es `-`.

## Casos que atrapan

- Contar las posiciones distintas: con `marco` y `arco` daría 5 y no 1.
- Olvidar el caso base: la primera fila y la primera columna valen `i` y `j`, no 0.
- Las operaciones que cuestan deben sumar la distancia.

Si falla, vuelve a la sección «Los subproblemas son prefijos» del tema.
