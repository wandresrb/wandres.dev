# Proyecto, hito 4: un índice invertido

Hasta el hito 3, cada búsqueda recorría el corpus entero. Este hito lo lee **una vez** y guarda, para cada palabra, los lugares donde aparece. Ese mapa de palabra a lugares se llama **índice invertido**: invertido porque el texto va de lugares a palabras, y el índice de palabras a lugares. Con él, una consulta mira solo las palabras que pide.

`src/lib.rs` trae resueltos los hitos anteriores, y `Resultado` ya escrito. `Indice` está vacío: sus campos los eliges tú.

## Lo que hay que escribir

Los documentos se numeran desde 0, en el orden del corpus, y salen de `documentos` del hito 2. Las líneas, desde 1 dentro de cada documento. Las palabras, con `palabras`. Solo se indexa el cuerpo de cada documento, no su título.

El índice no distingue mayúsculas: guarda y busca cada palabra en minúsculas (`to_lowercase()`).

- **`Indice::nuevo(corpus)`** lee el corpus una vez y construye el índice.
- **`documentos()`** devuelve cuántos documentos tiene.
- **`vocabulario()`** devuelve cuántas palabras distintas tiene.
- **`apariciones(palabra)`** devuelve un `(documento, línea)` por cada vez que aparece la palabra, en el orden del corpus. Si aparece dos veces en una línea, esa línea va dos veces.
- **`buscar(consulta)`** devuelve los documentos que tienen **todas** las palabras de la consulta, como `Resultado { titulo, puntaje }`. Una palabra repetida en la consulta cuenta una vez. El **puntaje** es cuántas veces aparecen en el documento, sumadas, las palabras de la consulta. El orden es de mayor a menor puntaje, y los empates van en el orden alfabético del título, el de `str::cmp`. Una consulta sin palabras no encuentra nada.

## La decisión

Este hito es de grado **Elegir**. Lo que se ve desde fuera está fijo; cómo se guarda adentro, no. Hay al menos dos formas razonables:

- el índice **presta del corpus**: los títulos son `&str` del texto, y el `Indice` lleva una vida;
- el índice **es dueño de lo suyo**: guarda `String`, copiadas una vez al construirlo, y no depende del texto.

Las palabras en minúsculas complican la primera: `"Rust"` en minúsculas ya no es un trozo del corpus. Decide qué guarda tu índice, con qué estructura, y escribe tu razón en un comentario de documentación, con `///`, encima de `struct Indice`. Los tests no la leen: la decisión es tuya, y la razón también.

Los tests aceptan las dos formas. Las firmas que tienes que cumplir son las del inicio. Si eliges que el índice preste, puedes darle una vida a `Indice` y a `nuevo`.

## Ejemplos

Con un corpus de cuatro documentos, `Rust`, `Python`, `C++` y `Go`:

| Llamada | Resultado |
|---|---|
| `apariciones("RUST")` | `[(0, 1), (0, 2), (0, 2), (1, 2), (3, 2)]` |
| `buscar("rust")` | `Rust` con 3, y después `Go` y `Python` con 1, en ese orden |
| `buscar("rust memoria")` | solo `Go`, el único que tiene las dos |
| `buscar("¿?")` | ninguno |

## Cómo se comprueba

La app corre los 16 tests de `tests/public.rs`. Uno construye el índice de un corpus de 3000 documentos y le hace 200 consultas.

Si falla `rust_vec_y_hashmap`, vuelve a la clase «Vec y HashMap». Si falla `rust_closures_y_capturas`, a la de closures: ahí está ordenar con un closure que desempata.
