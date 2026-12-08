# Proyecto, hito 3: opciones de terminal y errores con nombre

El buscador ya lee un corpus sin copiarlo. Ahora se usa como un programa de terminal de verdad:

```text
buscador [-c | -l] [-i] PALABRA
```

Y cuando lo usan mal, o el corpus está mal escrito, no se cae: devuelve un error que dice qué pasó.

`src/lib.rs` trae resuelto el hito 2, y los tipos nuevos ya escritos: `Modo`, `Opciones`, `ErrorDeUso`, `ErrorDeCorpus` y `Error`. Escribe las tres funciones que faltan. Los tests están en `tests/public.rs`.

## `leer_opciones(args: &[&str]) -> Result<Opciones, ErrorDeUso>`

Lee los argumentos de izquierda a derecha. Al primer error, lo devuelve.

| Argumento | Qué hace |
|---|---|
| `-c` | modo `Contar` |
| `-l` | modo `Documentos` |
| `-i` | `ignorar_mayusculas` en `true` |
| otro que empieza con `-` | `OpcionDesconocida` con ese argumento |
| cualquier otro | es la palabra; si ya había una, `SobraUnaPalabra` con la nueva |

Repetir una opción no es un error. Pedir `-c` y `-l` en la misma llamada sí: `DosModos`, al leer el segundo. Si al final no hubo palabra, `FaltaLaPalabra`. Sin `-c` ni `-l`, el modo es `Lineas`.

## `leer_corpus(corpus: &str) -> Result<Vec<Documento<'_>>, ErrorDeCorpus>`

Revisa el corpus línea por línea, contando desde 1, y devuelve el primer problema:

| Qué pasa | Error |
|---|---|
| una línea con texto antes del primer título | `TextoSinTitulo { linea }` |
| un título vacío, como `#` o `#   ` | `TituloVacio { linea }` |
| un título igual a uno anterior | `TituloRepetido { linea, titulo }` |

Las líneas vacías o solo con espacios antes del primer título no son un problema. Si no hay ninguno, devuelve los documentos, los mismos que da `documentos`.

## `ejecutar(args: &[&str], corpus: &str) -> Result<String, Error>`

Lee primero las opciones y después el corpus; el primer error que aparezca es el que devuelve, dentro de `Error::Uso` o `Error::Corpus`. Si todo está bien, devuelve lo que el programa escribiría en la terminal:

| Modo | Salida |
|---|---|
| `Lineas` | una línea `título:número: texto` por cada línea que tiene la palabra, en el orden del corpus |
| `Contar` | el número de líneas que tienen la palabra, y un salto de línea |
| `Documentos` | el título de cada documento que la tiene, una vez, uno por línea |

Cada línea de la salida termina en `\n`. Con `-i`, la palabra y las palabras del texto se comparan en minúsculas (`to_lowercase()`).

## Ejemplos

Con un corpus que tiene los documentos `Rust` y `Python`:

| Llamada | Resultado |
|---|---|
| `leer_opciones(&["-c", "rust", "-i"])` | `Ok`: `Contar`, `true`, `"rust"` |
| `leer_opciones(&["rust", "python"])` | `Err(SobraUnaPalabra("python"))` |
| `leer_corpus("# A\nuno\n#\n")` | `Err(TituloVacio { linea: 3 })` |
| `ejecutar(&["Python"], corpus)` | `"Python:1: Python corre el programa línea por línea.\n…"` |
| `ejecutar(&["-l", "-i", "rust"], corpus)` | `"Rust\nPython\n"` |
| `ejecutar(&[], "texto suelto\n")` | `Err(Error::Uso(FaltaLaPalabra))` |

## Cómo se comprueba

La app corre los 22 tests de `tests/public.rs`. Si falla `rust_operador_interrogacion`, vuelve a la clase «Que el error suba».
