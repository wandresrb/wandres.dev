# Resuelve por esquinas

El taller del tema decide cada semana cuántas mesas y sillas hacer. Con dos productos, el óptimo está en una esquina de la región, así que basta probar las esquinas. Vas a escribir ese algoritmo con aritmética exacta. Los decimales no sirven aquí: una comparación con error de redondeo puede aceptar un punto que está fuera.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub fn maximo(c: (i64, i64), restricciones: &[(i64, i64, i64)]) -> (i64, i64)
```

El problema es maximizar `c.0 · x + c.1 · y`, con `x ≥ 0` e `y ≥ 0`, y una lista de restricciones `(a, b, e)`, cada una de la forma `a · x + b · y ≤ e`.

Devuelve el valor óptimo como fracción `(p, q)`, reducida, con `q > 0`. Si el valor es entero, `q` es 1.

La región nunca está vacía y siempre está acotada: `e ≥ 0`, y los datos garantizan que hay un óptimo.

## Método

Sigue el pseudocódigo del tema. Las rectas candidatas son las de las restricciones más `x = 0` e `y = 0`. Para cada par que se cruce en un punto, calcula el punto como fracción, comprueba que cumple **todas** las restricciones y `x ≥ 0`, `y ≥ 0`, y guarda el mejor valor.

Dos rectas `a₁x + b₁y = e₁` y `a₂x + b₂y = e₂` se cruzan en un solo punto si `d = a₁b₂ − a₂b₁` no es 0, y entonces `x = (e₁b₂ − e₂b₁) / d` e `y = (a₁e₂ − a₂e₁) / d`. Usa `i128` para no desbordar.

## Ejemplos

| Objetivo | Restricciones | Resultado | Por qué |
|---|---|---|---|
| 5, 4 | `6x + 4y ≤ 24`, `x + 2y ≤ 6` | `21` | esquina (3, 1,5) |
| 3, 4 | `x + y ≤ 5`, `x + 3y ≤ 9` | `17` | esquina (3, 2) |
| 2, 3 | `2x + 2y ≤ 7`, `x + 3y ≤ 6` | `33/4` | esquina (2,25, 1,25) |
| 1, 0 | `x ≤ 4`, `y ≤ 9` | `4` | el óptimo está en un lado entero |
| 0, 0 | `x + y ≤ 3` | `0` | cualquier punto vale |

## Casos borde

- Hay coeficientes negativos en una restricción, como `−x + y ≤ 2`.
- Hay restricciones paralelas o repetidas: esos pares no se cruzan en un punto.
- Una esquina puede tener coordenadas fraccionarias aunque el valor sea entero.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Hay hasta 20 restricciones y coeficientes de hasta 1000 en valor absoluto.

Si falla, vuelve a «Decidir con desigualdades».
