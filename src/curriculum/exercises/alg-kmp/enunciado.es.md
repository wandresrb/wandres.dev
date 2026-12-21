# KMP

Un filtro de seguridad vigila un patrón en una corriente de registros. Los datos llegan por la red y no se pueden releer, y un atacante podría enviar entradas pensadas para que la búsqueda obvia tarde mucho. Necesitas una búsqueda que no retroceda nunca en el texto.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. Las cadenas son de letras ASCII: trabaja con `as_bytes()`.

**`bordes(p: &str) -> Vec<usize>`** devuelve la tabla de bordes: `f[i]` es la longitud del mayor trozo que es a la vez prefijo y sufijo de `p[0..=i]`, sin ser todo `p[0..=i]`. `p` no está vacío.

**`buscar(t: &str, p: &str) -> Vec<usize>`** devuelve todas las posiciones donde `p` aparece en `t`, de menor a mayor. **Las apariciones pueden solaparse**: tras encontrar una, `j` cae a `f[j − 1]`, no a 0.

No uses `str::find`, `matches` ni `windows`. La salida no mide el tiempo, pero la tabla sí se compara.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `bordes("ababaca")` | `[0, 0, 1, 2, 3, 0, 1]` |
| `bordes("aaaa")` | `[0, 1, 2, 3]` |
| `bordes("abcabc")` | `[0, 0, 0, 1, 2, 3]` |
| `bordes("abacabab")` | `[0, 0, 1, 0, 1, 2, 3, 2]` |
| `buscar("abcababcabd", "abcabd")` | `[5]` |
| `buscar("aaaaaa", "aa")` | `[0, 1, 2, 3, 4]` |
| `buscar("ababab", "abab")` | `[0, 2]` |
| `buscar("abc", "abcd")` | ninguna |

## Casos que suelen fallar

- Poner `j` a 0 tras un fallo pierde apariciones: busca `aab` en `aaab`.
- Usar `if` en vez de `mientras` al caer: una caída puede no bastar, y hay que seguir.
- Poner `j` a 0 tras encontrar pierde los solapes.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «KMP: no retroceder en el texto» del tema.
