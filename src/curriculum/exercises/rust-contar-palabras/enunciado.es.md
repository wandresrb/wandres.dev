# Contar palabras de un texto

Un editor de textos muestra abajo tres números mientras escribes: cuántas palabras lleva el texto, cuántas letras tiene la palabra más larga y cuántas oraciones hay. Vas a escribir las tres funciones que los calculan.

Separar por espacios no alcanza. En «Lunes,martes y miércoles.» hay cuatro palabras, aunque solo tres trozos entre espacios.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

Una **palabra** es un tramo de letras seguidas. Una letra es un carácter `c` con `c.is_alphabetic()`: cuenta la `ñ` y las vocales con tilde, y no cuentan los dígitos, los espacios ni los signos.

**`palabras(texto: &str) -> usize`** devuelve cuántas palabras tiene `texto`.

**`mas_larga(texto: &str) -> usize`** devuelve cuántas letras tiene la palabra más larga, o 0 si no hay ninguna.

**`oraciones(texto: &str) -> usize`** devuelve cuántas oraciones tiene `texto`. Una oración es un tramo con al menos una palabra que termina en `.`, `!` o `?`, o en el final del texto. Varios signos seguidos cierran una sola oración.

Recorre el texto una vez por función, carácter por carácter, con `for c in texto.chars()`.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `palabras("Lunes,martes y miércoles.")` | 4 |
| `palabras("año 2026, mes 11")` | 2 |
| `palabras("teórico-práctico")` | 2 |
| `mas_larga("uno tres cinco")` | 5 |
| `mas_larga("murciélago, sí")` | 10 |
| `oraciones("Hola. ¿Qué tal?")` | 2 |
| `oraciones("¡¿Qué?!")` | 1 |
| `oraciones("Uno. Dos! Tres? Cuatro")` | 4 |
| `oraciones("... ?! 3.")` | 0 |

## Casos que suelen fallar

- Contar cada letra que viene después de un espacio. En «Lunes,martes» la `m` viene después de una coma, y también empieza una palabra.
- Olvidar volver a 0 la longitud de la palabra actual cuando termina. Sin eso, «tres dos» da 7.
- Contar una oración por cada signo. «Espera...» es una sola.
- Olvidar la última oración cuando el texto no termina en signo.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus tres funciones.

Si falla, vuelve al paso «Contar palabras: lo que una vuelta le deja a la siguiente» de la clase.
