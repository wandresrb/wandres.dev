# Un filtro de Bloom con su tasa

Escribe un filtro de Bloom de enteros.

`nuevo(m, k)`: `m` bits a 0. No hace falta guardar bits sueltos: usa `Vec<u64>` o `Vec<bool>`.

Las `k` posiciones se calculan con **doble hash**, para no necesitar k funciones. Con `h1 = mezcla(clave)` y `h2 = mezcla(h1) | 1`, la posición `i` (de 0 a k − 1) es:

```text
(h1 + i · h2) mod m     con aritmética de u64 que da la vuelta
```

`mezcla` ya está escrita en la plantilla.

- `anadir(c)`: pone sus `k` bits.
- `quiza(c)`: `true` si todos están a 1.
- `unos()`: cuántos bits hay a 1.

La sesión trae `mide n`: añade las claves de 0 a n − 1 y prueba 100.000 claves que no se añadieron: te dice cuántas dieron «quizá». Con `m = 10000`, `k = 7` y `n = 1000`, debe salir cerca del 1 %. Con `n = 3000`, sube mucho. **Y nunca debe haber un falso negativo:** la sesión también lo comprueba, y `negativos` debe dar 0.

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.
