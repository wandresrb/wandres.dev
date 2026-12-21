# Arregla el heap del agente

Este heap lo escribió un agente. Las pruebas dicen que a veces, después de `from_values`, `pop` no devuelve el menor. Encuentra la línea y arréglala.

`from_values` convierte un array cualquiera en un min-heap: baja desde el último padre, `⌊n/2⌋ − 1`, hasta la raíz, intercambiando cada vez con el hijo menor. `valid` en la sesión comprueba el invariante, cada padre menor o igual que sus hijos: úsalo en los casos de ejemplo para ver cuándo se rompe.

**Método.** No cambies todo: revisa `bajar` contra el pseudocódigo del tema, línea a línea. El error es de una sola línea.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
