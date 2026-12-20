# Comprueba un producto de matrices

Un acelerador calcula productos de matrices enormes y a veces devuelve un resultado con una celda corrupta. Repetir el producto para revisarlo cuesta lo mismo que hacerlo. Vas a escribir el algoritmo de Freivalds, que lo comprueba mucho más rápido y con un error que tú eliges.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn parece_producto(a: &[Vec<i64>], b: &[Vec<i64>], c: &[Vec<i64>], rondas: usize, azar: &mut Azar) -> bool
```

`a`, `b` y `c` son matrices de `n × n`. En cada una de las `rondas`:

1. Construye un vector `r` de `n` posiciones, cada una con `azar.bit()`, que da 0 o 1.
2. Calcula `A × (B × r)` y `C × r`, multiplicando matriz por vector. No calcules `A × B`.
3. Si los dos vectores difieren en cualquier posición, devuelve `false`.

Si ninguna ronda los distingue, devuelve `true`.

Tienes que sortear un vector nuevo en cada ronda y comparar el vector entero. Un vector fijo tiene entradas malas: en el tema viste cómo una `C` errónea pasa siempre con `(1, 1)`.

## Ejemplos

Con `A = [[1, 2], [3, 4]]` y `B = [[5, 6], [7, 8]]`, y 40 rondas:

| `C` | Resultado | Por qué |
|---|---|---|
| `[[19, 22], [43, 50]]` | `si` | es el producto |
| `[[19, 22], [43, 51]]` | `no` | una celda mal: cada ronda la detecta con probabilidad 1/2 |
| `[[20, 21], [43, 50]]` | `no` | +1 y −1 en la misma fila: con `r = (1, 1)` no se notaría |

## Casos borde

- `n = 1`.
- Matrices de ceros.
- Un error en cualquier fila, no solo en la primera.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Las pruebas usan al menos 40 rondas, así que un `no` que debería ser `si` es imposible, y un `si` que debería ser `no` tiene una probabilidad de cerca de una entre un billón. Con una sola ronda fallarías la mitad de las veces.

Hay hasta 40 filas y valores de hasta 1000. Los productos caben en `i64`.

Si falla, vuelve a «Las Vegas y Monte Carlo».
