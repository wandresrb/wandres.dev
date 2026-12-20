# Construye un heap desde un array

Parte de tu min-heap de H1 y añade `from_values(a)`, que convierte un array cualquiera en un min-heap bajando desde el último padre, `⌊n/2⌋ − 1`, hasta la raíz, e intercambiando cada vez con el hijo menor. Añade también `as_slice`, que devuelve el array del heap.

Las pruebas usan `build a b …` (que llama a `from_values`), `pop`, `len` y `valid`.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
