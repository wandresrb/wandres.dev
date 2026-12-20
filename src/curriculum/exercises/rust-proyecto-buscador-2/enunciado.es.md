# Proyecto, hito 2: leer el corpus sin copiarlo

El buscador del hito 1 contaba en un solo texto. Ahora busca en un **corpus**: un archivo con varios documentos, cada uno con su título. Lo carga entero en un `String`, y todo lo que devuelve son trozos de ese texto. No copia ni una línea.

## El formato del corpus

Una línea que empieza con `#` abre un documento. Su título es lo que sigue al `#`, sin los espacios de los bordes. El **cuerpo** del documento son las líneas que siguen, hasta el próximo título o el final del texto.

```text
# Rust
Rust revisa los préstamos al compilar.
Un &str es un trozo prestado de un texto.

# Python
Python corre el programa línea por línea.
Rust y Python se llaman entre sí con PyO3.
```

Lo que haya antes del primer título no es de ningún documento y se ignora.

## Lo que hay que escribir

Edita `src/lib.rs`. `Documento` y `Linea` ya están escritos: sus campos son `&str` que apuntan al corpus.

**`palabras(texto: &str) -> Vec<&str>`** devuelve las palabras de `texto`, en orden. Desde este hito, una palabra es un tramo de letras o dígitos seguidos (`c.is_alphanumeric()`): todo lo demás la corta. Cada palabra es un trozo de `texto`.

**`documentos(corpus: &str) -> Vec<Documento<'_>>`** devuelve los documentos del corpus, en orden. `cuerpo` es el trozo del corpus entre el final de la línea del título y el comienzo del título siguiente, tal cual, con sus saltos de línea.

**`Documento::lineas_con(&self, palabra: &str) -> Vec<Linea>`** devuelve las líneas del cuerpo que tienen `palabra` entre sus palabras, con el título del documento y su número dentro del cuerpo, desde 1. La comparación distingue mayúsculas.

**`buscar(corpus: &str, palabra: &str) -> Vec<Linea>`** devuelve las líneas de todos los documentos que tienen la palabra, en el orden del corpus.

## Dos firmas que no están bien

El inicio no compila, y es a propósito: dos firmas no dicen de dónde sale lo que devuelven.

- La de `buscar` no compila. El error es el E0106 y trae una sugerencia. Antes de aceptarla, decide de qué entrada pueden salir las líneas que devuelve.
- La de `lineas_con` compila, pero promete algo que no conviene. Lo vas a notar al escribir `buscar`.

Las dos se arreglan en la firma, no en el cuerpo.

## Ejemplos

Con el corpus de arriba:

| Llamada | Resultado |
|---|---|
| `palabras("¿Rust,Python?")` | `["Rust", "Python"]` |
| `palabras("C++ y C#")` | `["C", "y", "C"]` |
| títulos de `documentos(corpus)` | `["Rust", "Python"]` |
| `buscar(corpus, "Rust")` | la línea 1 de `Rust` y la línea 2 de `Python` |
| `buscar(corpus, "rust")` | ninguna |

Para que `cuerpo` sea un trozo del corpus necesitas saber en qué byte empieza cada línea. `corpus.split_inclusive('\n')` da las líneas con su salto, y sumando sus `len()` sabes en qué posición vas.

## Cómo se comprueba

La app corre los 20 tests de `tests/public.rs`. Varios comprueban que lo que devuelves apunta dentro del texto original, y dos, que las líneas sobreviven a los documentos y a la palabra buscada.

Si falla un grupo, vuelve a su clase: `rust_slices` a «Trozos de un texto», `rust_structs_con_referencias` y `rust_elision_de_vidas` a «Structs que prestan», y `rust_anotar_vidas` a «Vidas con nombre».
