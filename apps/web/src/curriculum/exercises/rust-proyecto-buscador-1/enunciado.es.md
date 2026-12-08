# Proyecto, hito 1: un buscador que cuenta

Este es el primer hito del proyecto de la ruta: un buscador de texto que va a crecer contigo hasta la última unidad. Hoy es lo más pequeño que se puede llamar buscador. Recibe un texto y una palabra, y responde tres preguntas:

- ¿Cuántas veces aparece la palabra?
- ¿Cuántas líneas la tienen?
- ¿En qué línea aparece primero?

Son las preguntas que se le hacen a `grep`, el buscador de la terminal: `grep -c` cuenta las líneas que tienen una palabra y `grep -n` dice en qué líneas está.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`veces(texto: &str, palabra: &str) -> usize`** devuelve cuántas veces aparece `palabra` en `texto`.

**`lineas_con(texto: &str, palabra: &str) -> usize`** devuelve cuántas líneas de `texto` tienen la palabra. Una línea que la tiene tres veces cuenta una vez.

**`primera_linea(texto: &str, palabra: &str) -> usize`** devuelve el número de la primera línea que tiene la palabra, contando desde 1. Si ninguna la tiene, devuelve 0.

En este hito, una **palabra** es un trozo del texto entre espacios, tal cual. `"compila"` no aparece en `"compilador"`, y `"rust,"` con su coma es otra palabra que `"rust"`. Las líneas vacías también cuentan para el número de línea.

## Dos herramientas

- `texto.split_whitespace()` ya la viste: parte el texto por los espacios. Con `for trozo in texto.split_whitespace()` recorres sus trozos uno por uno, igual que recorrías los caracteres con `chars()`.
- `texto.lines()` es nueva y funciona igual, pero parte el texto en sus líneas: `for linea in texto.lines()` da una línea por vuelta, sin el salto de línea.

Dos textos se comparan con `==`: `trozo == palabra` es `true` si son iguales letra por letra.

Una función puede llamar a otra que escribiste antes. Si `veces` ya funciona, `veces(linea, palabra)` te dice cuántas veces está la palabra en una sola línea.

## Ejemplos

Con este texto:

```text
rust compila antes de correr
el compilador de rust lee todo el programa
python corre línea por línea
rust rust rust

cargo run compila y corre
```

| Llamada | Resultado |
|---|---|
| `veces(texto, "rust")` | 5 |
| `lineas_con(texto, "rust")` | 3 |
| `primera_linea(texto, "corre")` | 3 |
| `primera_linea(texto, "cargo")` | 6 |
| `primera_linea(texto, "java")` | 0 |

## Casos que suelen fallar

- Declarar la cuenta dentro del `for`. Cada vuelta crea una variable nueva que empieza en 0, y lo que contó la vuelta anterior se pierde.
- Sumar en `lineas_con` todas las apariciones de una línea. `rust rust rust` es una línea.
- Seguir recorriendo en `primera_linea` después de encontrarla, y quedarse con la última. `return` sale de la función en ese momento.
- Empezar a contar las líneas en 0.

## Cómo se comprueba

La app corre los 12 tests de `tests/public.rs`. Cada grupo lleva el nombre de un concepto: si falla uno de `rust_mutabilidad`, vuelve a la clase «Variables que no cambian y números con tamaño».
