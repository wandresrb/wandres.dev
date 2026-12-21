# Comprueba el invariante del máximo

En el tema viste que un bucle se demuestra con una frase que no deja de ser cierta. Aquí vas a escribir esa frase como código: un predicado que mira un estado del bucle y dice si la frase se cumple. Así el invariante deja de ser un comentario y pasa a ser algo que se puede ejecutar.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`mayor(a: &[i32]) -> i32`** devuelve el mayor valor de `a`. El array siempre tiene al menos un valor. Usa el bucle del tema, que empieza con `m = a[0]` e `i = 1`. No uses `iter().max()`.

**`cumple_invariante(a: &[i32], i: usize, m: i32) -> bool`** decide si el estado `(i, m)` cumple el invariante del bucle de `mayor` en el momento de llegar a la condición:

```text
1 ≤ i ≤ longitud(a), y m es el mayor valor entre a[0] y a[i − 1]
```

Las dos partes cuentan. Devuelve `false` si `i` vale 0 o es mayor que `longitud(a)`, y también si `m` no es el mayor de ese trozo. Un `m` que sí aparece en el array, pero no es el mayor del trozo, no cumple. Un `m` mayor que todo el trozo y que ni siquiera está en él tampoco cumple.

## Ejemplos

Con `a = [3, 8, 5, 9, 2]`:

| `i` | `m` | Resultado | Por qué |
|---|---|---|---|
| 1 | 3 | `true` | el trozo es `[3]` |
| 3 | 8 | `true` | el mayor de `[3, 8, 5]` es 8 |
| 3 | 9 | `false` | el 9 existe, pero está fuera del trozo |
| 3 | 5 | `false` | está en el trozo y no es el mayor |
| 5 | 9 | `true` | es el estado de salida: todo el array |
| 0 | 3 | `false` | aún no hay trozo |
| 6 | 9 | `false` | `i` se sale del array |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Los valores caben en `i32` y pueden ser negativos: el array `[-4, -7]` es de los que atrapan al bucle que empieza con `m = 0`.

Si falla, vuelve a la sección «Inicio, conservación, salida y terminación» del tema.
