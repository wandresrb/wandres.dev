# Escribe el adversario de la búsqueda

Alguien te pregunta «¿tu número es menor o igual que `m`?». Tú no pensaste ningún número: vas a responder de manera que tarde lo más posible, sin contradecirte nunca. Es el adversario del tema, y lo que escribes es la demostración hecha programa: ninguna estrategia termina antes de `⌈log₂ n⌉` preguntas contra él.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`Adversario::new(n: u64)`** empieza con los candidatos `0, 1, …, n − 1` vivos, con `n ≥ 1`.

**`pregunta(&mut self, m: u64) -> bool`** responde a «¿x ≤ m?». Mira cuántos vivos quedarían con cada respuesta:

- si todos los vivos son `≤ m`, responde `true` y no cambia nada;
- si ninguno lo es, responde `false` y no cambia nada;
- si no, responde `true` cuando el lado `≤ m` tiene **al menos** tantos vivos como el otro, y `false` en caso contrario, y descarta el lado que no eligió.

**`vivos(&self) -> u64`** devuelve cuántos candidatos quedan.

**`preguntas_minimas(n: u64) -> u32`** devuelve `⌈log₂ n⌉`, sin usar `f64`: el menor `q` con `2^q ≥ n`. Para `n = 1` es 0.

## Ejemplos

Es el ejemplo del tema, con `n = 16`.

| Operación | Respuesta | Vivos después |
|---|---|---|
| `inicio 16` | `ok` | 16 |
| `pregunta 3` | `no` | 12: del 4 al 15 |
| `pregunta 7` | `no` | 8: del 8 al 15 |
| `pregunta 11` | `si` | 4: del 8 al 11 |
| `pregunta 20` | `si` | 4: todos son ≤ 20 |
| `vivos` | `4` | |
| `minimas 16` | `4` | |
| `minimas 17` | `5` | |

## Casos borde

- Una pregunta que ya no parte a los vivos no descarta nada, pero debe responder de forma coherente: en `pregunta 20` responder `no` sería contradecirse.
- Con un solo vivo, todas las respuestas ya están fijadas.
- Los valores de `n` llegan a `2⁶²`.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «Un adversario que responde sobre la marcha» del tema.
