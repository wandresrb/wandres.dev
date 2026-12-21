# Dos firmas que devuelven un préstamo

`src/lib.rs` tiene dos funciones con el cuerpo ya escrito. Las dos devuelven un `&str`, y ninguna dice de qué entrada sale. Por eso el proyecto no compila: `rustc` responde con el error E0106 de la clase.

Tu trabajo es solo la firma. No cambies los cuerpos.

**`mas_largo(x, y)`** devuelve el más largo de los dos textos. Si miden lo mismo, devuelve `x`.

**`hasta(texto, separador)`** devuelve el trozo de `texto` que va antes de la primera aparición de `separador`. Si `separador` no aparece, devuelve `texto` entero.

| Llamada | Resultado |
|---|---|
| `mas_largo("abeto", "pino")` | `"abeto"` |
| `mas_largo("sol", "luna")` | `"luna"` |
| `hasta("clave=valor", "=")` | `"clave"` |
| `hasta("sin separador", "=")` | `"sin separador"` |

Para cada función, mira el cuerpo y responde la pregunta de la clase: ¿de qué entradas puede salir lo que devuelve? Ata con `'a` esas entradas y el resultado, y ninguna más.

## Si no compila otra vez

La sugerencia de `rustc` para el E0106 pone `'a` en todas las entradas. En una de las dos funciones eso no es lo que quieres. Si aceptas la sugerencia ahí, lo que deja de compilar es un test: `tests/public.rs` usa el resultado de `hasta` cuando el separador ya no existe, y el error dice que el separador «does not live long enough».

## Cómo se comprueba

La app compila y corre los 6 tests de `tests/public.rs`. Cuatro comprueban lo que devuelven las funciones. Los otros dos les pasan `String` y usan el resultado mientras esos `String` viven o después de que uno muere: solo compilan si cada firma dice bien de dónde sale lo que devuelve.
