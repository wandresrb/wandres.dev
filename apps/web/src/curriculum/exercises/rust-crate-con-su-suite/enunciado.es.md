# Un crate de versiones, con su suite

Cuando escribes `serde = "1.0"` en `Cargo.toml`, cargo tiene que decidir cuál de todas las versiones publicadas de `serde` instalar. Para eso lee cada versión, las ordena y se queda con la mayor que acepta el requisito. Vas a escribir un crate que hace eso.

En la app el crate se llama `practice`, y `tests/public.rs` es su suite: otro crate que lo usa desde fuera, como lo usaría cargo. Solo ve lo que es `pub`, y lo pide por caminos concretos.

## Primero, que la suite compile

`src/lib.rs` tiene todo en la raíz: `Version`, `ErrorVersion`, `Requisito` y `elegir`, casi todo con `todo!()`. Al empezar, el proyecto no compila: la suite pide `practice::version::Version` y `practice::requisito::Requisito`, y esos módulos no existen.

Organiza el crate así:

| Camino | Qué hay |
|---|---|
| `practice::version` | `Version` y `ErrorVersion` |
| `practice::requisito` | `Requisito` |
| `practice::elegir` | la función `elegir`, en la raíz |
| `practice::Version`, `practice::ErrorVersion`, `practice::Requisito` | los mismos tipos, reexportados en la raíz con `pub use` |

Los campos de `Version` y de `Requisito` quedan privados. Quien usa el crate crea una `Version` con `Version::nueva` o `Version::parse`, y la lee con `mayor()`, `menor()` y `parche()`. Dentro de `requisito`, `Version` se trae con `use crate::version::Version;`.

## Las versiones

Una versión tiene tres números separados por puntos: `MAYOR.MENOR.PARCHE`, como `1.4.2`.

**`Version::parse(texto) -> Result<Version, ErrorVersion>`** parte el texto en cada `.`, con `split('.')`:

| Qué pasa | Error |
|---|---|
| no hay exactamente tres partes | `Partes(n)`, con las que hay. `""` tiene una parte, vacía |
| una parte está vacía o tiene algo que no es una cifra del 0 al 9 | `NoEsNumero(parte)` |
| una parte de más de una cifra empieza con 0, como `04` | `CeroALaIzquierda(parte)` |
| solo cifras, pero no cabe en un `u64` | `NoEsNumero(parte)` |

Las partes se revisan en orden y se devuelve el error de la primera que falla.

Cuidado: `"+4".parse::<u64>()` devuelve `Ok(4)`. Un `+` no es una cifra, así que revisa las cifras antes de llamar a `parse`.

**`Version` se escribe** con `{}` como se leyó: `1.4.2`. Implementa `Display`.

**`Version` se ordena** por `mayor`, después por `menor` y después por `parche`, como números: `1.10.0` es mayor que `1.9.0`, aunque como texto sería al revés. Si usas `#[derive(PartialOrd, Ord)]`, compara los campos en el orden en que están declarados.

## Los requisitos

Un requisito es un operador seguido de una versión. El operador dice qué versiones acepta:

| Requisito | Acepta | Ejemplo |
|---|---|---|
| `^1.2.3`, o `1.2.3` sin operador | desde `1.2.3` hasta antes de `2.0.0` | `1.9.0` sí, `2.0.0` no |
| `^0.2.3` | desde `0.2.3` hasta antes de `0.3.0` | `0.2.9` sí, `0.3.0` no |
| `^0.0.3` | solo `0.0.3` | `0.0.4` no |
| `~1.2.3` | desde `1.2.3` hasta antes de `1.3.0` | `1.2.9` sí, `1.3.0` no |
| `=1.2.3` | solo `1.2.3` | |

La regla de `^` es la de cargo: el primer número distinto de cero es el que no puede cambiar, porque cambiarlo es romper la API. Cargo también acepta requisitos cortos, como el `1.0` de `serde`; aquí un requisito siempre lleva los tres números.

**`Requisito::parse(texto)`** quita el operador del principio, si hay uno de los tres, y lee el resto con `Version::parse`. Si el resto no es una versión, devuelve ese mismo error: `>1.2.3` da `NoEsNumero(">1")`.

**`acepta(&self, version: &Version) -> bool`** dice si la versión cumple el requisito.

## Elegir

**`elegir(requisito, publicadas: &[Version]) -> Option<Version>`** devuelve la mayor de las versiones publicadas que el requisito acepta, o `None` si ninguna sirve. Las publicadas pueden venir en cualquier orden.

| Requisito | Publicadas | Resultado |
|---|---|---|
| `^1.2.0` | `1.0.0`, `1.2.0`, `1.10.1`, `2.0.0`, `1.9.3` | `Some(1.10.1)` |
| `0.4.0` | `0.5.0`, `0.4.7`, `0.4.12`, `0.4.3` | `Some(0.4.12)` |
| `^3.0.0` | `1.0.0`, `2.5.1` | `None` |

## Tu propia suite

Los tests de `tests/public.rs` son los que cuentan, pero puedes agregar los tuyos en `src/lib.rs`, dentro de un `#[cfg(test)] mod tests`. Desde ahí ves también lo privado, como una función auxiliar que lee cada parte. Córrelos en la terminal, en la carpeta del proyecto, con `cargo test --lib`.

## Cómo se comprueba

Los tests llaman a la API pública y comparan cada resultado entero con el esperado. Si falla, vuelve a la sección «Lo que promete una versión» de la clase «Módulos y crates». Si no compila, a «La cara pública de un crate».
