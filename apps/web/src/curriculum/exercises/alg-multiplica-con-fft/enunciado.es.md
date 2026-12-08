# Multiplica polinomios con FFT

Una biblioteca de procesamiento de audio aplica filtros largos con dos bucles anidados, y un filtro de un segundo tarda demasiado. Vas a escribir la pieza que lo resuelve: la transformada recursiva del tema y la multiplicación de polinomios construida con ella.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`. El archivo ya trae el tipo `C`, un número complejo con suma, resta y producto. Usa `f64`, sin bibliotecas externas.

```rust
pub fn fft(a: &[C], w: C) -> Vec<C>
pub fn multiplica(a: &[i64], b: &[i64]) -> Vec<i64>
```

- **`fft`** recibe un array cuya longitud `n` es potencia de 2 y la raíz `w`, y devuelve el array de valores del tema. Sigue el pseudocódigo: separa pares e impares, llama con `w × w` y aplica las mariposas.
- **`multiplica`** recibe los coeficientes de dos polinomios, con `a[i]` como coeficiente de `xⁱ`, y devuelve los del producto, con longitud `a.len() + b.len() − 1`. Los dos arrays tienen al menos un valor.

Para `multiplica`, sigue el plan del tema:

1. Elige `n`, la menor potencia de 2 que no sea menor que `a.len() + b.len() − 1`, y rellena con ceros.
2. Transforma los dos con `w = e^(2πi/n)`, que se construye con `C::raiz(n)`.
3. Multiplica posición por posición.
4. Aplica `fft` con la raíz inversa, `C::raiz(n).conjugado()`, y divide cada valor entre `n`.
5. **Redondea** cada parte real al entero más cercano.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `multiplica([1, 2], [3, 4])` | `[3, 10, 8]` |
| `multiplica([5], [7])` | `[35]` |
| `multiplica([1, 0, −1], [1, 1])` | `[1, 1, −1, −1]` |
| `fft` de `[1, 2, 0, 0]` con `C::raiz(4)` | `[3, 1 + 2i, −1, 1 − 2i]` |
| `fft` de `[1, 0, 2, 1]` con `C::raiz(4)` | `[4, −1 − i, 2, −1 + i]` |

## Casos borde

- Polinomios de un solo coeficiente: `n = 1` y la transformada no hace nada.
- Coeficientes negativos y ceros, incluidos ceros al final. La longitud del resultado no cambia.
- Si la suma de longitudes menos 1 ya es potencia de 2, no hay que subir al doble.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Hay hasta 4096 coeficientes, de hasta 1000 en valor absoluto. Con esos tamaños, los `f64` dan el entero correcto después de redondear.

Si falla, vuelve a «Multiplicar cambiando de representación». Si los resultados son correctos solo a veces, revisa el tamaño y el redondeo.
