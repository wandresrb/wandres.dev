# Un match sobre un número

Un parqueadero cobra según los minutos que el carro estuvo adentro:

| Minutos | Tarifa |
|---|---|
| de 0 a 15 | 0 |
| de 16 a 60 | 3000 |
| de 61 a 180 | 7000 |
| más de 180 | 12000 |

`src/lib.rs` tiene la función `tarifa`, que recibe los minutos como `u32` y devuelve lo que se cobra. Por ahora devuelve siempre 0.

Escribe su cuerpo con un solo `match` sobre `minutos`. Los bordes cuentan: 15 minutos no pagan, 16 sí.

Guarda. La app compila y corre los tests de `tests/public.rs`. Si un borde falla, vuelve al paso «match elige por el valor» de la clase.
