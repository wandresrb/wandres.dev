# La suite que atrapa lo que compila

Una lista de resultados muestra cada título recortado a un ancho. Alguien escribió `recortar` para eso, y alguien más va a cambiarla mañana. Tu trabajo es la suite que dice si una versión de `recortar` sirve.

## La especificación

`recortar(texto: &str, max: usize) -> String` mide en caracteres, no en bytes:

- Si `texto` tiene `max` caracteres o menos, lo devuelve igual.
- Si tiene más, devuelve los primeros `max - 1` caracteres seguidos de `…`, un solo carácter. El resultado mide exactamente `max`.
- Si `max` es 0 y el texto no cabe, devuelve `""`. Nunca hace panic.

| Llamada | Resultado |
|---|---|
| `recortar("hola", 10)` | `"hola"` |
| `recortar("hola mundo", 5)` | `"hola…"` |

## Por qué la suite es una función

En tu propio crate, estos tests irían en `tests/recortar.rs`, un test de integración: otro crate que usa `recortar` sin ver por dentro. La app no corre tus archivos de `tests/`: solo corre su `tests/public.rs`. Así que tu suite vive en `src/lib.rs` como una función, `suite`, y recibe la versión de `recortar` que tiene que juzgar:

```rust
pub fn suite(recortar: fn(&str, usize) -> String)
```

`fn(&str, usize) -> String` es el tipo de una función con esa firma. Dentro de `suite` la llamas como a cualquier función y comparas con `assert_eq!`. Si un `assert_eq!` falla, hace panic, y eso es lo que quiere decir «la suite rechazó esta versión».

## Cómo se comprueba

`tests/public.rs` llama a tu `suite` siete veces:

- con una versión correcta, que tiene que pasar sin ningún panic;
- con seis versiones que compilan con la misma firma, pero no cumplen la especificación. Tu suite tiene que hacer panic con cada una.

El `suite` de `src/lib.rs` ya tiene dos comprobaciones. La primera atrapa a una de las seis. La segunda, `largo.len() >= 0`, no atrapa a ninguna: un `usize` nunca es negativo, y el compilador ya lo garantiza. Por eso rustc avisa que esa comparación es inútil.

Agrega casos hasta atrapar a las seis. Piensa en los bordes de la especificación antes de abrir `tests/public.rs`: ahí están las seis versiones, y leerlas primero es leer las respuestas. Después de terminar, léelas y fíjate qué caso atrapó a cada una.

Si falla, vuelve a la sección «Lo que el compilador no ve» de la clase «Tests y macros».
