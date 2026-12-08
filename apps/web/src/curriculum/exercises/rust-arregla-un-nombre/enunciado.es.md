# Arregla un nombre mal escrito

Este proyecto no compila. Al guardar, la app lo compila con el Rust de tu máquina y te muestra el error de `rustc`, el mismo que leíste en la clase.

`src/lib.rs` tiene una función, `despedida`, que recibe un nombre y devuelve el texto `Adiós, <nombre>!`. `format!` funciona como `println!`, pero en vez de imprimir el texto lo devuelve.

Lee el error en el orden de la clase: qué regla se rompió, en qué línea y qué sugiere. Arregla `src/lib.rs` y guarda. Cuando compile, la app corre los tests de `tests/public.rs`, que llaman a `despedida("Ada")` y esperan `Adiós, Ada!`.
