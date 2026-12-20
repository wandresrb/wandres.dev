# Un canal que envía números

Varios hilos producen números y uno solo los recibe. Entre ellos hay un canal de `std::sync::mpsc`.

## Lo que hay que escribir

Edita `src/lib.rs`.

**`recoger(listas: Vec<Vec<u32>>) -> Vec<u32>`** lanza un hilo por cada lista. Cada hilo envía por el canal los números de su lista, uno por uno y en orden. `recoger` los recibe y los devuelve en el orden en que llegaron.

**`sumas_por_lista(listas: Vec<Vec<u32>>) -> Vec<u64>`** lanza también un hilo por lista, pero cada hilo envía un solo mensaje: la suma de su lista. Devuelve las sumas en el orden de las listas, no en el que llegaron.

## Ejemplos

| Llamada | Resultado |
|---|---|
| `recoger(vec![vec![3, 1, 4], vec![10, 20]])` | los cinco números, por ejemplo `[3, 10, 1, 4, 20]` o `[3, 1, 4, 10, 20]` |
| `recoger(vec![])` | `[]` |
| `sumas_por_lista(vec![vec![1, 2, 3], vec![10], vec![]])` | `[6, 10, 0]` |

## Lo que comprueban los tests

- Que lleguen todos los números. Los tests ordenan lo que devuelves antes de compararlo, porque el orden entre hilos cambia de una corrida a otra.
- Que los números de una misma lista lleguen en el orden de esa lista.
- Que la función termine. Cada test espera 5 segundos como máximo.
- Que las sumas vuelvan en el orden de las listas aunque la primera lista sea mucho más larga y su hilo termine último.

## Casos que suelen fallar

- El recorrido `for n in rx` termina cuando ya no queda ningún `Sender`. Si cada hilo recibe un clon y el `Sender` original sigue vivo en la función, el canal nunca se cierra y la función no vuelve: el test dice *no terminó en 5 segundos*.
- `rx.recv()` recibe un solo valor.
- Guardar las sumas en el orden en que llegan. Para devolverlas en el orden de las listas, cada mensaje tiene que decir de qué lista viene.
- Sumar en `u32`: dos números grandes desbordan.

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`. Si falla, vuelve al paso «El canal se cierra cuando se va el último Sender» de la clase.
