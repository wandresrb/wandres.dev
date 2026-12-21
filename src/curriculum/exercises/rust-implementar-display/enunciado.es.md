# Implementa Display para una fracción

Este proyecto no compila. `src/lib.rs` define un tipo `Fraccion`, con un numerador `num` y un denominador `den`, y los tests de `tests/public.rs` lo escriben con `format!("{}", …)`. Al guardar, la app te muestra el error E0277: `Fraccion` no implementa `Display`, el trait que pide `{}`.

Implementa `std::fmt::Display` para `Fraccion`, como en la clase:

- `Fraccion { num: 3, den: 4 }` se escribe `3/4`, sin espacios;
- si el denominador es 1, solo el numerador: `Fraccion { num: 5, den: 1 }` se escribe `5`.

El texto va a `f` con `write!`. Si usas `println!` dentro de `fmt`, el texto sale por la terminal y no llega a quien llamó a `format!`.

Cuando compile, la app corre los 4 tests. Si alguno falla, el mensaje trae lo que escribió tu `fmt` (`left`) y lo que se esperaba (`right`).
