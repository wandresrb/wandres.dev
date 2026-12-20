# Sumar un vector en dos hilos

Un vector de números se suma por mitades: la izquierda en un hilo, la derecha en otro, y quien llama junta los dos resultados.

## Lo que hay que escribir

Edita `src/lib.rs` y escribe **`sumar_en_dos_hilos(numeros: &[i64]) -> (Mitad, Mitad)`**:

- La mitad izquierda son los primeros `numeros.len() / 2` números, y la derecha, el resto. Con un largo impar, la derecha lleva uno más.
- Cada mitad se suma en un hilo nuevo, distinto del que llama a la función y distinto del de la otra mitad.
- Cada `Mitad` dice cuánto sumó y en qué hilo: `thread::current().id()`, llamado dentro del hilo que suma, devuelve el identificador de ese hilo. Con eso los tests comprueban que de verdad usaste dos hilos.

La función recibe los números prestados. Quien llama los sigue teniendo cuando la función vuelve.

## Ejemplos

| `numeros` | Resultado |
|---|---|
| `[1, 2, …, 10]` | sumas `15` y `40` |
| `[1, 2, 3]` | sumas `1` y `5` |
| `[7]` | sumas `0` y `7` |
| `[]` | sumas `0` y `0` |

## Casos que suelen fallar

- Un hilo de `thread::spawn` no puede llevarse un trozo de `numeros`, ni siquiera con `move`: el trozo es un préstamo, y `spawn` pide que todo lo que el hilo usa dure `'static`. rustc lo rechaza con el error E0521, *borrowed data escapes outside of function*. Las dos salidas son las de la clase: darle a cada hilo sus propios números, en un `Vec` que se lleva con `move`, o lanzar los hilos dentro de `thread::scope`, que sí deja prestar.
- Sumar una de las dos mitades en el hilo que llama mientras la otra corre en un hilo nuevo.
- Lanzar un solo hilo que suma las dos mitades.

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`. Si falla, vuelve al paso «Un hilo no sabe cuándo termina quien lo lanzó» de la clase.
