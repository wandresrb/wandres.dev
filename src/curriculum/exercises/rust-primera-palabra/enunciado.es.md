# La primera palabra, como trozo

Escribe en `src/lib.rs` la función de la clase, completa:

```rust
pub fn primera_palabra(texto: &str) -> &str
```

Devuelve la primera palabra de `texto` como un trozo del mismo texto, sin copiarlo. Las palabras se separan con espacios `' '`, y todo lo demás, letras con tilde o signos como `¿`, es parte de la palabra.

Hay una diferencia con la clase: si el texto empieza con espacios, se saltan. Entonces el trozo tiene dos bordes: dónde empieza la palabra y dónde termina.

| Llamada | Resultado |
|---|---|
| `primera_palabra("hola mundo")` | `"hola"` |
| `primera_palabra("   buenas tardes")` | `"buenas"` |
| `primera_palabra("año nuevo")` | `"año"` |
| `primera_palabra("¿qué tal?")` | `"¿qué"` |
| `primera_palabra("sol")` | `"sol"` |
| `primera_palabra("   ")` | `""` |

`todo!()` es un hueco que compila pero se cae si se ejecuta: reemplázalo por tu código.

## Casos que suelen fallar

- `ñ` y `ú` ocupan dos bytes. Un rango que cuenta letras en lugar de bytes corta la palabra o se cae en mitad de una letra. Las posiciones de `char_indices()` siempre son bytes y siempre caen en el borde de una letra.
- `..i` llega hasta `i` sin incluirlo. Con `..=i` el espacio queda dentro de la palabra.

## Cómo se comprueba

La app corre 9 tests de `tests/public.rs`. Dos de ellos comprueban que la palabra que devuelves apunta dentro del texto que recibiste, que es lo que hace un trozo.
