# Buscar en una fila con Option

En una oficina, la gente espera turno en una fila. La fila es un slice de nombres, `&[&str]`, y el primero de la fila tiene el turno 1.

Edita `src/lib.rs` y escribe dos funciones:

**`posicion(fila, nombre) -> Option<usize>`** busca `nombre` en la fila y devuelve `Some` con la posición de la primera vez que aparece, contando desde 0. Si no aparece, devuelve `None`. No uses un número especial, como 0 o `usize::MAX`, para decir que no está: 0 es una posición válida.

**`turno(fila, nombre) -> String`** usa `posicion` y arma el mensaje:

| Llamada | Resultado |
|---|---|
| `turno(&["Ada", "Grace"], "Ada")` | `Ada tiene el turno 1` |
| `turno(&["Ada", "Grace"], "Grace")` | `Grace tiene el turno 2` |
| `turno(&["Ada", "Grace"], "Alan")` | `Alan no está en la fila` |

Haz un `match` sobre lo que devuelve `posicion`, con una rama para `Some` y otra para `None`. `format!` arma un `String` como `println!` arma una línea.

El código de inicio compila, pero cada función termina en `todo!()`, que detiene el programa si llega ahí. Por eso todos los tests fallan al empezar. Lee `tests/public.rs` y corre `cargo test`.
