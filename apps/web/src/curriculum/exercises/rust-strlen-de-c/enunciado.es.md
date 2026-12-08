# Llamar a strlen de C

`strlen` es una función de la biblioteca de C. Recibe la dirección de una cadena de C y cuenta sus bytes hasta el primer byte cero. Tu programa ya está enlazado con esa biblioteca, así que no hace falta instalar nada: basta con declararla.

Escribe en `src/lib.rs`:

- **El bloque `unsafe extern "C"`** con la firma de `strlen`. En C es `size_t strlen(const char *s)`: en Rust, el argumento es un `*const c_char` y el resultado un `usize`.
- **`largo(s: &CStr) -> usize`**: llama a `strlen` con la dirección de `s`. Es una función segura: `&CStr` garantiza que la cadena termina en cero.
- **`largo_de(texto: &str) -> Option<usize>`**: convierte el texto en un `CString` y lo mide con `largo`. Un `&str` puede traer un byte cero en medio, y una cadena de C no: en ese caso devuelve `None`.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `largo(c"hola")` | `4` |
| `largo(c"año")` | `4`: la `ñ` ocupa dos bytes |
| `largo_de("Ada")` | `Some(3)` |
| `largo_de("a\0b")` | `None` |

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`: cadenas vacías, con tildes, una de 1000 letras y textos con un cero dentro.

Si algo falla, vuelve al paso «Declarar strlen y creerle» de la clase.
