# Mejor y peor caso de buscar repetidos

Un validador comprueba que una lista de identificadores no tenga repetidos. Sus autores dicen que «es O(n²)», pero en producción a veces termina al instante. Vas a medir por qué: un mismo tamaño puede costar muy distinto según la entrada.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`repetidos(a: &[i64]) -> (bool, u64)`** ejecuta exactamente este algoritmo y devuelve si encontró un repetido y cuántas comparaciones `a[i] = a[j]` hizo, contando también la que encuentra el par:

```text
para i desde 0 hasta longitud(a) − 1:
    para j desde i + 1 hasta longitud(a) − 1:
        si a[i] = a[j]:
            devolver verdadero
devolver falso
```

No cambies el orden de los bucles, y para en cuanto encuentres el par.

**`mejor_caso(n: u64) -> u64`** devuelve las comparaciones de la entrada más favorable de tamaño `n`.

**`peor_caso(n: u64) -> u64`** devuelve las comparaciones de la entrada menos favorable de tamaño `n`.

Son fórmulas: no construyas ningún array. El mejor caso no es un array pequeño: `n` está fijo y la entrada es favorable. Con `n` igual a 0 o 1 no hay ningún par, así que los dos casos valen 0.

## Ejemplos

| Llamada | Resultado | Por qué |
|---|---|---|
| `repetidos(&[4, 4, 1, 9, 2])` | `(true, 1)` | el primer par ya es igual |
| `repetidos(&[4, 8, 1, 9, 2])` | `(false, 10)` | 4 + 3 + 2 + 1 |
| `repetidos(&[1, 2, 3, 3])` | `(true, 6)` | el par igual es el último que se mira |
| `mejor_caso(5)` | 1 | |
| `peor_caso(5)` | 10 | se suma, no es 5 × 5 |
| `peor_caso(1000)` | 499500 | n(n − 1)/2 |

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

`n` llega hasta 10⁹, y `peor_caso` cabe en `u64`. Los arrays tienen hasta 300 valores.

Si falla, vuelve a la sección «Caso y cota: dos preguntas distintas» del tema.
