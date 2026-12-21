# Mensajes en espejo

Un club de lectura se manda mensajes cifrados con dos trucos. El primero, **espejo**, invierte cada palabra y la deja en su sitio: `hola mundo` queda `aloh odnum`. El segundo, **al revés**, deja cada palabra como está y las ordena de la última a la primera: `uno dos tres` queda `tres dos uno`. Si aplicas los dos, el mensaje entero queda invertido letra por letra.

Vas a escribir las funciones que cifran y descifran. Todas reciben `String` y devuelven `String`: cada texto se mueve de una función a otra, y el trabajo es moverlos sin pedir memoria de más.

## Lo que hay que escribir

Edita `src/lib.rs`. Hoy cada función devuelve lo que recibe, o lo suelta con `drop` y devuelve algo vacío.

**`invertir(palabra: String) -> String`** devuelve los caracteres de `palabra` en orden inverso: `"hola"` da `"aloh"`. `palabra.chars()` da los caracteres uno a uno, y `palabra.chars().rev()` los da del último al primero; los dos se recorren con `for c in ...`. Invierte caracteres, no bytes: `"canción"` da `"nóicnac"`.

**`unir(frase: String, palabra: String) -> String`** pega `palabra` al final de `frase` con un espacio en medio: `"hola"` y `"mundo"` dan `"hola mundo"`. Si una de las dos está vacía, devuelve la otra, sin espacios de sobra. Cuando `frase` no está vacía, agrega la palabra **sobre el mismo texto de `frase`**: no armes uno nuevo con `format!` ni con `clone`.

**`espejo(frase: String) -> String`** invierte cada palabra y la deja en su sitio. **`al_reves(frase: String) -> String`** pone las palabras de la última a la primera. Las dos recorren la frase carácter por carácter y juntan la palabra en curso; cuando encuentran un espacio, la palabra está completa. Usa `invertir` y `unir`.

**`es_palindromo(palabra: String) -> bool`** dice si `palabra` se lee igual al derecho y al revés: `"reconocer"` sí, `"hola"` no. Dos `String` se comparan con `==`.

Las frases traen palabras separadas por un solo espacio, sin espacios al principio ni al final, y las mayúsculas cuentan como letras distintas. Una frase vacía da una frase vacía, y una palabra vacía es palíndromo.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `invertir("año")` | `"oña"` |
| `unir("", "mundo")` | `"mundo"` |
| `unir("tres dos", "uno")` | `"tres dos uno"` |
| `espejo("anita lava la tina")` | `"atina aval al anit"` |
| `al_reves("el perro come")` | `"come perro el"` |
| `al_reves(espejo("ohco sal a azalp"))` | `"plaza a las ocho"` |
| `es_palindromo("ojos")` | `false` |

## Cuántos clone

Una vez que la palabra en curso se movió a `invertir` o a `unir`, la variable puede recibir un texto nuevo con `palabra = String::new()`, si es `mut`. No hace falta clonarla.

Con un solo `clone` en todo el archivo basta, y está en `es_palindromo`: ahí sí necesitas a la vez la palabra como llegó y la invertida. Si te aparece un `clone` en otro sitio, pregúntate qué salida de la clase lo evita.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones. Uno usa `as_ptr()`, la dirección donde empieza el texto en el montón, para comprobar que `unir` agrega la palabra sobre el texto de `frase` y no sobre una copia.

Los tests no cuentan tus `clone` fuera de `unir`. Esa cuenta la haces tú.

Si falla, vuelve a la clase «Copiar o clonar».
