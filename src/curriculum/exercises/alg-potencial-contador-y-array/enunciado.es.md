# Lleva la cuenta del potencial

El potencial suele quedarse en el papel. Aquí lo vas a llevar en código: dos estructuras que, en cada operación, informan de lo que costó de verdad y de lo que pagó la cuenta de ahorros. Al ver los números correr, se nota por qué las operaciones caras no encarecen la secuencia.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

```rust
pub struct Paso { pub real: i64, pub potencial: i64, pub amortizado: i64 }

impl Contador { pub fn incrementar(&mut self) -> Paso }
impl Arreglo { pub fn push(&mut self) -> Paso }
```

**`Contador`** es el contador binario del tema: empieza en 0 y crece sin límite de bits. `incrementar` le suma 1. El costo real es el número de bits que cambian. El potencial es el número de bits en 1.

**`Arreglo`** es el array que duplica. No hace falta guardar datos: lleva solo `n`, los valores que tiene, y `c`, su capacidad. Empieza con `n = 0` y `c = 0`. En un `push`:

- si `n = c`, la capacidad pasa a `max(1, 2c)` y el costo real es `n + 1`, porque copia `n` valores y escribe uno;
- si no, el costo real es 1.

Su potencial es `2n − c`.

En los dos casos, `potencial` es el valor **después** de la operación, y `amortizado` es `real + potencial después − potencial antes`.

## Ejemplos

Los primeros pasos, como `real potencial amortizado`:

| Operación | Contador | Arreglo |
|---|---|---|
| 1.ª | `1 1 2` | `1 1 2` |
| 2.ª | `2 1 2` | `2 2 3` |
| 3.ª | `1 2 2` | `3 2 3` |
| 4.ª | `3 1 2` | `1 4 3` |
| 5.ª | `1 2 2` | `5 2 3` |

## Casos borde

- La primera operación de cada estructura parte de `Φ = 0`.
- El contador debe seguir funcionando después de muchos incrementos: si lo guardas como vector de bits, hay que añadir uno nuevo.
- Las dos estructuras son independientes. Intercalar operaciones no cambia sus números.

## Cómo se comprueba

Una operación por línea:

- `inc` responde `real potencial amortizado` del contador;
- `push` responde lo mismo del arreglo.

Si falla, vuelve a «Una cuenta de ahorros para el trabajo» o a «El array que duplica, con potencial».
