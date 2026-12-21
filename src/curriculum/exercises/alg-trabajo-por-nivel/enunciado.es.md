# El árbol de una recurrencia

Una herramienta interna estima el costo de funciones recursivas antes de ejecutarlas. Para cada recurrencia necesita el trabajo nivel por nivel, y no una fórmula de memoria. Vas a escribir ese cálculo: es el árbol de recursión del tema, convertido en un bucle.

La recurrencia es:

```text
T(n) = a · T(n / b) + n^c        con T(1) = 1
```

con `a ≥ 1`, `b ≥ 2`, `c ≥ 0`, y `n` siempre es una potencia de `b`.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

**`niveles(a: u64, b: u64, c: u32, n: u64) -> Vec<u64>`** devuelve el trabajo de cada nivel, de la raíz hacia abajo. El último elemento son las hojas. Con `k` niveles de tamaño mayor que 1:

- el nivel `i` tiene `a^i` llamadas de tamaño `n / b^i`, y cada una paga `(n / b^i)^c`;
- las hojas son `a^k` llamadas, y cada una paga 1.

Si `n = 1`, solo hay hojas: el resultado es `[1]`. Ningún valor pasa de 2⁶³.

**`caso(a: u64, b: u64, c: u32) -> u32`** devuelve el caso del Teorema Maestro comparando `a` con `b^c`, sin usar decimales: 1 si `a > b^c`, 2 si son iguales y 3 si `a < b^c`.

## Ejemplos

| `a` | `b` | `c` | `n` | `niveles` | Total | `caso` |
|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 8 | `8 8 8 8` | 32 | 2 |
| 4 | 2 | 1 | 8 | `8 16 32 64` | 120 | 1 |
| 3 | 2 | 1 | 16 | `16 24 36 54 81` | 211 | 1 |
| 2 | 2 | 2 | 16 | `256 128 64 32 16` | 496 | 3 |
| 1 | 2 | 0 | 16 | `1 1 1 1 1` | 5 | 2 |
| 5 | 3 | 1 | 1 | `1` | 1 | 1 |

## Cómo se comprueba

El programa recibe una operación por línea y responde una línea:

- `niveles a b c n` responde los valores separados por espacios;
- `total a b c n` responde la suma de los niveles;
- `caso a b c` responde 1, 2 o 3.

La sesión calcula `total` sumando lo que devuelve `niveles`.

Si falla, vuelve a la sección «Recurrencias y el árbol de recursión» del tema.
