# Escribe Count-Min

Tu servicio recibe millones de peticiones y quieres saber qué URL se piden más, sin guardarlas. Vas a escribir el resumen del tema: `d` filas de `w` contadores, que nunca responden menos que la verdad.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`CountMin::new(w: usize, d: usize)`** crea `d` filas de `w` contadores en cero.

**`sumar(&mut self, x: u64, c: u64)`** registra que `x` apareció `c` veces: suma `c` en una celda de cada fila.

**`consulta(&self, x: u64) -> u64`** devuelve el mínimo de las `d` celdas de `x`.

La función hash ya está escrita y no la cambies. La fila `i`, desde 0, usa:

```text
h(i, x) = ((a × x + b) mod 1000003) mod w     con a = 3 + 2i y b = 1 + 5i
```

## Ejemplos

Con `new(7, 2)`, en la fila 0 tienes `a = 3`, `b = 1`, y en la fila 1, `a = 5`, `b = 6`.

| Operación | Respuesta | Por qué |
|---|---|---|
| `nuevo 7 2` | `ok` | |
| `sumar 10 3` | `ok` | fila 0: `31 mod 7 = 3`; fila 1: `56 mod 7 = 0` |
| `sumar 3 2` | `ok` | fila 0: `10 mod 7 = 3`, choca con el 10; fila 1: `21 mod 7 = 0`, también choca |
| `consulta 10` | `5` | los dos valores chocaron en las dos filas: exceso de 2 |
| `consulta 5` | `0` | fila 0: `16 mod 7 = 2`, celda en cero |

El tercer ejemplo es a propósito: muestra que el resumen puede pasarse. Nunca se queda corto.

## Casos borde

- Antes de cualquier `sumar`, toda consulta da 0.
- `sumar x 0` no cambia nada.
- Con `d = 1` el mínimo es la única celda.
- Los valores de `x` llegan hasta 10¹²; la función dada no se desborda en `u64`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Frecuencias con Count-Min» del tema.
