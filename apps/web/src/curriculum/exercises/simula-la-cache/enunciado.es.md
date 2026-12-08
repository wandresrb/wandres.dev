# Simula una caché

Escribe un simulador. No medimos tiempos, que varían: contamos fallos, que no.

Una caché guarda `k` líneas de 64 bytes. La línea de una dirección es `direccion / 64`.

- `leer(dir)`: si la línea de `dir` está cargada, es un acierto y esa línea pasa a ser la más reciente. Si no, es un fallo: se cuenta, se carga, y si ya había `k` líneas se expulsa la menos reciente.
- `fallos()`: el total.

Con la sesión puedes probar los dos recorridos del tema. `array n` lee `n` enteros de 4 bytes desde la dirección 0; `lista n` lee `n` nodos, cada uno a 256 bytes del anterior. Los dos llaman a tu `leer`.

**Ejemplo.** Con `k = 4`: leer 0, 8 y 70 son fallo, acierto y fallo. `array 1600` da 100 fallos. `lista 1600` da 1600.

No hace falta ninguna estructura rápida: un `Vec<u64>` con la línea más reciente al final basta.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
