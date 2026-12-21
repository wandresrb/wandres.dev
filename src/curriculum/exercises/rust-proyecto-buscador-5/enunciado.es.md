# Proyecto, hito 5: indexar en varios hilos

Construir el índice es una pasada por todo el corpus, en un solo hilo. Este hito la reparte: cada hilo indexa una parte de los documentos, y al final los índices parciales se juntan en uno.

`src/lib.rs` trae resueltos los hitos anteriores. El `Indice` del inicio es dueño de lo suyo: guarda los títulos como `String` y las palabras en un `HashMap`. Escribe dos métodos.

## `juntar(&mut self, otro: Indice)`

Agrega a `self` los documentos de `otro`, **después** de los suyos. Los documentos de `otro` se renumeran: el que era su documento 0 pasa a ser el documento `self.documentos()`, y así los demás. Después de juntar, el índice responde lo mismo que si se hubiera construido de una vez con los dos corpus seguidos.

## `Indice::en_paralelo(corpus: &str, hilos: usize) -> Indice`

Construye el mismo índice que `Indice::nuevo(corpus)`, repartiendo los documentos entre `hilos` hilos:

- cada hilo indexa un tramo de documentos seguidos;
- los tramos se juntan en el orden del corpus, sin importar qué hilo termina primero;
- con más hilos que documentos, algunos no tienen nada que hacer, o no se lanzan;
- con `hilos` en 0, usa uno.

## La decisión

Este hito es de grado **Elegir**, como el anterior. Los hilos necesitan los documentos, y los documentos son trozos del corpus, que es de quien llama. Hay más de una forma de dárselos:

- hilos con alcance, `thread::scope`, que pueden usar préstamos del corpus;
- hilos con `thread::spawn`, que exigen que lo que se llevan viva todo lo necesario: una copia de su parte, o un texto compartido con `Arc`;
- y para traer los resultados, el valor que devuelve cada `join`, o un canal.

Elige, y escribe tu razón en un comentario `///` encima de `en_paralelo`: qué se copia, qué se comparte, y cómo garantizas el orden. Los tests no la leen.

## Cómo se comprueba

La app corre los 11 tests de `tests/public.rs`. Comparan tu índice con el de `Indice::nuevo` en todo lo que se ve desde fuera: documentos, vocabulario, apariciones y búsquedas, con 1, 2, 3, 4, 8 y 16 hilos, y con un corpus de 2000 documentos.

Los tests no pueden ver si de verdad usaste varios hilos. Eso lo compruebas tú: mide con `std::time::Instant` cuánto tarda cada versión con un corpus grande.

Si falla `rust_hilos_y_send_sync`, vuelve a la clase «Hilos: lo que el compilador deja cruzar».
