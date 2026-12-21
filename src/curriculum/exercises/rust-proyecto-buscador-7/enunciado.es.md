# Proyecto, hito 7: una API pública lista para publicar

El buscador hace todo lo que tenía que hacer. Ahora lo va a usar otro programa, escrito por alguien que no va a leer tu código. Este hito convierte el proyecto en un crate.

`src/lib.rs` trae el hito 6 resuelto, entero: el corpus, las opciones, el índice, la red simulada y el servidor, todo en un archivo y casi todo `pub`. Así como está, no compila contra los tests: el código de quien lo usa ya está escrito, y pide algo que tu crate todavía no tiene.

## El contrato

Quienes van a usar tu crate escribieron `tests/public.rs`. Piden poco:

- un tipo **`Buscador`** en la raíz del crate, `practice::Buscador`;
- **`Buscador::desde_corpus(corpus: &str)`**, que devuelve el buscador o un error si el corpus está mal escrito, con las reglas del hito 3;
- **`documentos(&self) -> usize`**;
- **`buscar(&self, consulta: &str)`**, que devuelve los resultados ordenados como en el hito 4, cada uno con los métodos **`titulo()`** y **`puntaje()`**;
- que un `Buscador` siga sirviendo cuando el texto del corpus ya no existe, y que se pueda compartir entre hilos con `Arc`;
- que el error se pueda mostrar con `{}`, con la línea del problema y, si se repite un título, ese título, y que sea un `std::error::Error`, para que `?` lo convierta en un `Box<dyn Error>`.

## Lo que propones tú

Este hito es de grado **Proponer**. Fuera del contrato, la API es tuya:

- en qué módulos se organiza el crate, y qué queda en la raíz con `pub use`;
- qué deja de ser `pub`, y qué campos pasan a ser privados detrás de métodos;
- si el servidor, las opciones de terminal o el índice forman parte de la API, y con qué nombres;
- la documentación: un `//!` al principio del crate que diga para qué sirve y cómo se empieza, y un `///` con un ejemplo en cada cosa pública.

Los ejemplos de la documentación son doc tests. La app no los corre: solo corre `tests/public.rs`. Córrelos tú con `cargo test --doc`, y mira cómo queda la documentación con `cargo doc --open`.

## Cómo se comprueba

La app corre los 8 tests de `tests/public.rs`. Primero tiene que compilar: hasta que exista `Buscador`, el error es el E0432.

Publicar de verdad no se hace desde la app: su `Cargo.toml` es fijo y el crate se llama `practice`. Para publicarlo, copia tu `src/lib.rs` a un proyecto propio creado con `cargo new --lib`, completa su `Cargo.toml` y prueba con `cargo publish --dry-run`.

Si falla `rust_traits`, vuelve a la clase de traits: ahí está `Display`.
