# Decide dónde va un clone

`src/lib.rs` tiene una función privada, `exclamar`, que recibe un texto, le agrega `!` y lo devuelve. Las otras tres la usan:

| Función | Con `"hola"` devuelve |
|---|---|
| `antes_y_despues` | `"hola / hola!"`: el texto como llegó y el exclamado |
| `exclamar_si_es_corto` | `"hola!"` si el texto tiene 5 letras o menos; si no, el texto como llegó |
| `doble_exclamacion` | `"hola!!"` |

El proyecto no compila: las tres funciones tienen un E0382. Para las tres, `rustc` sugiere lo mismo, agregar un `clone()`. Las tres compilan si le haces caso, pero en solo una el clone es el arreglo correcto.

## Lo que hay que hacer

Arregla cada función con una de las tres salidas de la clase, y elige una distinta para cada una:

- **clonar**, si de verdad hacen falta dos textos independientes al mismo tiempo;
- **reordenar**, si basta con usar el texto antes de moverlo;
- **usar lo que devuelve la función**, si el cambio que hace `exclamar` es justo lo que quieres conservar.

Antes de escribir, decide para cada función cuál es y por qué. No cambies `exclamar`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman a las tres funciones. Uno usa `as_ptr()`, la dirección donde empieza el texto en el montón, para comprobar que `exclamar_si_es_corto` devuelve el mismo texto que recibió y no una copia: ese test falla si clonas donde no hacía falta.

Si falla, vuelve al paso «Tres salidas para un valor movido» de la clase.
