# Comprueba el certificado de una asignación

Un servicio externo te devuelve una asignación de trabajadores a tareas y asegura que es la de menor costo. No quieres repetir su cálculo ni creerle sin más. Te entrega también los números del dual, y con ellos puedes comprobar la afirmación en un bucle. Este es el trabajo de un revisor: no resolver el problema, sino decidir si una respuesta está demostrada.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

```rust
pub enum Veredicto { Optimo, AsignacionInvalida, DualInvalido, NoCoincide }

pub fn certifica(costo: &[Vec<i64>], asignacion: &[usize], u: &[i64], v: &[i64]) -> Veredicto
```

`costo` es una matriz de `n × n`. `asignacion[i]` es la tarea del trabajador `i`. `u` y `v` tienen `n` números cada uno. Comprueba en este orden y devuelve el primer problema que encuentres:

1. **`AsignacionInvalida`** si `asignacion` no es una permutación de `0` a `n − 1`: una tarea repetida o una fuera de rango.
2. **`DualInvalido`** si en alguna celda `u[i] + v[j] > costo[i][j]`.
3. **`NoCoincide`** si la suma de `costo[i][asignacion[i]]` no es igual a la suma de todos los `u` más todos los `v`.
4. **`Optimo`** si pasa las tres comprobaciones.

Fíjate en lo que significa cada veredicto. `NoCoincide` no dice que la asignación sea mala: dice que este certificado no la demuestra.

## Ejemplos

Con la matriz del tema, `[[4, 1, 3], [2, 0, 5], [3, 2, 2]]`:

| `asignacion` | `u` | `v` | Resultado | Por qué |
|---|---|---|---|---|
| `[1, 0, 2]` | `[1, 0, 0]` | `[2, 0, 2]` | `optimo` | 5 = 5 y todas las celdas cumplen |
| `[1, 1, 2]` | `[1, 0, 0]` | `[2, 0, 2]` | `asignacion-invalida` | la tarea 1 se repite |
| `[1, 0, 2]` | `[2, 0, 0]` | `[2, 0, 2]` | `dual-invalido` | la celda (0, 0) da 4, vale; la (0, 1) da 2 y el costo es 1 |
| `[0, 1, 2]` | `[1, 0, 0]` | `[2, 0, 2]` | `no-coincide` | la asignación cuesta 6 y el dual vale 5 |
| `[1, 0, 2]` | `[0, 0, 0]` | `[0, 0, 0]` | `no-coincide` | el dual es válido, pero solo demuestra que nada baja de 0 |

## Casos borde

- `n` puede ser 1.
- `u` y `v` pueden tener valores negativos.
- Hay varios duales válidos para un mismo óptimo. No busques uno: comprueba el que te dan.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Hay hasta 12 trabajadores. Usa `i64`.

Si falla, vuelve a «El dual: una prueba del óptimo».
