# Las n reinas y los subconjuntos

En una exploración no solo importa la respuesta: importa cuánto trabajo costó. Una exploración que acierta recorriendo todo el árbol no está podando. Por eso aquí vas a devolver dos números en cada problema: lo que encontraste y lo que hiciste para encontrarlo.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`reinas(n: usize) -> (u64, u64)`** coloca `n` reinas en un tablero de `n` por `n` sin que dos se ataquen, fila por fila, con las columnas probadas de 0 a `n − 1`. Devuelve:

- `soluciones`: cuántas maneras hay;
- `colocaciones`: cuántas veces se colocó una reina **que pasó la comprobación**. Una columna que choca no cuenta.

La comprobación se hace **antes** de colocar: si una reina choca con las anteriores, no se entra en esa rama.

**`subconjuntos(a: &[u32], objetivo: u32) -> (u64, u64)`** cuenta los subconjuntos de `a` que suman `objetivo`. Usa exactamente esta función:

```text
función f(pos, suma):
    llamadas ← llamadas + 1
    si suma = objetivo:
        soluciones ← soluciones + 1
    para i desde pos hasta n − 1:
        si suma + a[i] ≤ objetivo:
            f(i + 1, suma + a[i])
```

Empieza con `f(0, 0)` y devuelve `(soluciones, llamadas)`. Todos los números de `a` son positivos. El subconjunto vacío cuenta si `objetivo` es 0.

## Ejemplos

| Llamada | Resultado | Por qué |
|---|---|---|
| `reinas(1)` | `(1, 1)` | una reina, una casilla |
| `reinas(2)` | `(0, 2)` | ninguna solución; solo cabe la primera reina |
| `reinas(4)` | `(2, 16)` | las 16 colocaciones del tema |
| `reinas(6)` | `(4, 152)` | |
| `subconjuntos([1, 3, 4, 6], 7)` | `(2, 9)` | la tabla del tema |
| `subconjuntos([2, 3, 5, 7, 8], 10)` | `(3, 13)` | |
| `subconjuntos([1, 2, 3], 100)` | `(0, 8)` | no se poda nada: 2³ llamadas |

## Casos que suelen fallar

- Si no deshaces, las marcas de una rama abandonada bloquean las siguientes y encuentras menos soluciones.
- Si comprobas solo al llenar el tablero, las soluciones salen bien y `colocaciones` sale enorme.
- Si cambias `≤` por `<`, pierdes todas las soluciones de `subconjuntos`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Elegir, comprobar y deshacer» del tema.
