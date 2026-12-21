# Une reescribiendo al más pequeño

Un servicio agrupa cuentas que resultan ser de la misma persona. Cada cuenta guarda la etiqueta de su grupo, y al unir dos grupos hay que reescribir etiquetas. Alguien teme que eso sea cuadrático. Vas a escribir la estructura con la regla del tema y a medir que el potencial paga las reescrituras.

## Lo que hay que escribir

Edita `src/lib.rs`. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

```rust
impl Etiquetas {
    pub fn nuevo(n: usize) -> Self
    pub fn unir(&mut self, a: usize, b: usize) -> u64
    pub fn juntos(&self, a: usize, b: usize) -> bool
    pub fn potencial(&self) -> f64
}
```

- **`nuevo(n)`** crea `n` elementos, del 0 al `n − 1`, cada uno solo en su conjunto.
- **`unir(a, b)`** une los conjuntos de `a` y `b`, y devuelve cuántas etiquetas reescribió. Si ya estaban juntos, devuelve 0. Reescribe siempre el conjunto **más pequeño**. Si tienen el mismo tamaño, reescribe el de `b`.
- **`juntos(a, b)`** responde si están en el mismo conjunto, en O(1).
- **`potencial()`** devuelve la suma, sobre cada elemento `x`, de `log₂(n / tam(x))`, donde `tam(x)` es el tamaño de su conjunto.

Para encontrar los elementos que hay que reescribir, guarda una lista de miembros por etiqueta: no recorras todos los elementos. Esa lista también es parte del conjunto más pequeño: al unir, sus miembros pasan a la lista del grande.

## Ejemplos

Con `n = 8`, los pasos del tema:

| Operación | Respuesta | `potencial` después |
|---|---|---|
| `unir(0, 1)` | 1 | 22.000 |
| `unir(2, 3)` | 1 | 20.000 |
| `unir(0, 2)` | 2 | 16.000 |
| `unir(0, 3)` | 0 | 16.000 |
| `unir(4, 0)` | 1 | 12.390 |

En la última, el conjunto de `0` tiene 4 elementos, y el de `4` tiene 1: se reescribe el de `4`, aunque sea el primer argumento.

## Casos borde

- `n = 1`: el potencial es 0.
- Unir dos veces los mismos elementos.
- Cualquier orden de uniones: el total nunca pasa de `n log₂ n`, que es el `Φ` de partida.

## Cómo se comprueba

Una operación por línea:

- `nuevo n` responde `ok` y reinicia todo;
- `une a b` responde las etiquetas reescritas;
- `juntos a b` responde `si` o `no`;
- `total` responde cuántas etiquetas se reescribieron desde el último `nuevo`;
- `potencial` responde el valor con 3 decimales.

`n` llega hasta 5000.

Si falla, vuelve a «Unir conjuntos: el potencial que gana».
