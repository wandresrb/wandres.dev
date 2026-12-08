# Una función mayor para cualquier tipo

Este proyecto no compila. `src/lib.rs` tiene una función `mayor` que devuelve el mayor de dos enteros, pero los tests de `tests/public.rs` también la llaman con decimales, letras, textos y `String`. Al guardar, la app te muestra el error E0308: la función espera un `i32` y recibe otra cosa.

Haz que `mayor` sirva para cualquier tipo que se pueda comparar, con una sola función, como `mayor_de` en la clase:

1. cambia `i32` por un parámetro de tipo `T`;
2. guarda y lee el error nuevo: dice qué le falta prometer a `T`;
3. agrega el bound que pide y guarda otra vez.

No escribas una función por tipo. Cuando compile, la app corre 5 tests; el último le pasa dos `String`, que se mueven a la función y uno vuelve como resultado.
