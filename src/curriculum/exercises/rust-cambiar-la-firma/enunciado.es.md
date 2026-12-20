# Cambia la firma: de mover a prestar

`src/lib.rs` tiene dos funciones escritas como en la unidad de propiedad: las dos reciben el `String` y se quedan con él.

- `contar_vocales` solo mira el texto y cuenta cuántas vocales tiene.
- `firmar` agrega al final de una carta un salto de línea, una raya y un nombre. Como se queda con la carta, la devuelve firmada.

Los tests de `tests/public.rs` son quien llama a esas funciones, y ya llaman como en la clase: prestan el texto con `&` y la carta con `&mut`, y después siguen usando lo que prestaron.

```rust
let texto = String::from("murciélago");
assert_eq!(contar_vocales(&texto), 5);

let mut carta = String::from("Nos vemos el lunes.");
firmar(&mut carta, "Ada");
assert_eq!(carta, "Nos vemos el lunes.\n— Ada");
```

Por eso el proyecto no compila: cada firma pide un `String` y recibe una referencia. Al guardar, la app te muestra el error `E0308`, «mismatched types», que dice qué tipo esperaba la función y cuál recibió.

Cambia solo las firmas y lo que haga falta dentro de cada función. Para cada una, pregúntate qué hace con el texto: si solo lo lee, `&`; si lo cambia, `&mut`. Una función que recibe la carta prestada no necesita devolverla: quien llama ya la tiene.

Cuando compile, la app corre 4 tests. Si `firmar` cambia una copia en lugar de la carta prestada, el test ve la carta sin firma.
