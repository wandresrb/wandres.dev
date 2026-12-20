# Construye una tabla perfecta

Un compilador consulta millones de veces un conjunto fijo de palabras clave. Vas a construir una tabla de dos niveles sin ninguna colisión, en la que buscar son dos cálculos y una comparación, siempre.

Los sorteos son reproducibles, para que las pruebas puedan comprobar tu construcción: en lugar de azar de verdad, usas un generador dado.

## Lo que ya está escrito

`src/lib.rs` trae el generador y la función, y no debes cambiarlos. Lee `tests/public.rs` para ver qué se espera y corre `cargo test`.

- `P = 2147483647`, un primo mayor que cualquier clave.
- `Sorteos::new()` empieza siempre con el mismo estado.
- `Sorteos::par(&mut self)` devuelve el siguiente par `(a, b)`.
- `h(a, b, x, m)` calcula `((a × x + b) mod P) mod m`.

## Lo que hay que escribir

**`Tabla::construir(claves: &[u64]) -> Tabla`**, con claves distintas. Crea **un solo** `Sorteos` y úsalo para todo, en este orden:

1. **Primer nivel.** Con `n = claves.len()`: saca un par, reparte las claves en `n` cubetas con `h(a, b, x, n)` y calcula la suma de `nᵢ²`. Si la suma es mayor que `4n`, saca otro par y repite.
2. **Segundo nivel.** Para cada cubeta con claves, **en orden de posición**: su tabla tiene `nᵢ²` celdas. Saca un par y coloca sus claves con `h(a, b, x, nᵢ²)`. Si dos claves caen en la misma celda, saca otro par y repite.

Cada par sacado es un **intento**, en cualquiera de los dos niveles.

**`esta(&self, x: u64) -> bool`** responde en O(1): busca la posición, y comprueba que la celda contenga exactamente `x`. Debe funcionar con claves que no están, también si caen en una celda ocupada.

**`espacio(&self) -> u64`** devuelve la suma de `nᵢ²`.

**`intentos(&self) -> u64`** devuelve los pares sacados.

Con cero claves, `espacio` e `intentos` dan 0 y `esta` da falso.

## Ejemplos

| Operación | Respuesta |
|---|---|
| `construir 5` | `ok` |
| `espacio` | `1` |
| `intentos` | `2` |
| `esta 5` | `si` |
| `esta 6` | `no` |

Una clave necesita un par para el primer nivel y otro para su cubeta. Con más claves, el resultado depende del generador: por eso importa seguir el orden.

## Cómo se comprueba

Una operación por línea: `construir k₁ k₂ …`, que reemplaza la tabla, `esta x`, que responde `si` o `no`, `espacio` e `intentos`.

Si falla, vuelve a la sección «Tablas perfectas de dos niveles» del tema.
