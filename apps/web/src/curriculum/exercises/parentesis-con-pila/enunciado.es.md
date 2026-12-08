# Comprueba los paréntesis

Primero la estructura. `Pila` guarda enteros sobre un `Vec<i64>`, con el tope al final: `push`, `pop`, `tope` y `len`.

Después el problema que resuelve. `equilibrado(texto)` dice si los tres tipos de paréntesis `()`, `[]` y `{}` de un texto cierran bien:

- cada cierre corresponde al **apertura más reciente** que sigue abierta;
- al terminar no queda ninguna abierta;
- todo lo demás se ignora.

`([]{})` y `a(b)c` están bien. `(]`, `((` y `)(` no. Una pila lo resuelve: cada apertura entra, cada cierre debe coincidir con el tope. Usa tu `Pila` con el código de cada carácter.

La sesión recibe el texto sin espacios.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
