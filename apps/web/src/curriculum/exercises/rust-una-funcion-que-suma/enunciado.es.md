# Una función que suma

Un sensor de luz entrega lecturas de 0 a 255, y cada una llega en un `u8`. La app suma dos lecturas seguidas y necesita el total exacto, aunque pase de 255.

`src/lib.rs` tiene la función `suma`, que recibe las dos lecturas como `u8` y devuelve un `u16`. Por ahora devuelve siempre 0. Al compilar, rustc avisa que `a` y `b` no se usan: es cierto, todavía no las usas.

Escribe el cuerpo de `suma` para que devuelva la suma exacta: con 200 y 100 tiene que devolver 300. No cambies la firma.

Guarda. La app compila y corre los tests de `tests/public.rs`. Si un test termina con `attempt to add with overflow`, vuelve al paso «Cuando el resultado no cabe» de la clase.
