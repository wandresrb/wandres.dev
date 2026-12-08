# Balanceador con pesos multiplicativos

Un balanceador consulta a `n` predictores antes de enviar tráfico a un servidor. Cada uno vota 1 si el servidor aguantará y 0 si no. Ninguno es de fiar del todo. Vas a escribir la mayoría ponderada del tema, que al final habrá fallado poco más que el mejor predictor, sin saber cuál es.

## Lo que hay que escribir

Edita `src/lib.rs`. Los tests están en `tests/public.rs`: léelos y corre `cargo test`.

**`Pesos::new(n: usize)`** empieza con todos los pesos en 1.

**`predice(&mut self, votos: &[u8]) -> u8`** recibe un voto por experto. Calcula `S1`, la suma de pesos de quienes votan 1, y `S0`, la de quienes votan 0. Devuelve 1 si `S1 ≥ S0`, y 0 si no. Guarda lo necesario para el siguiente paso.

**`resultado(&mut self, real: u8)`** recibe la respuesta real de la última predicción y hace tres cosas: cuenta un error del algoritmo si su predicción no coincide con `real`; divide entre 2 el peso de cada experto cuyo voto no coincide con `real`; y le cuenta un error a ese experto.

**`errores(&self) -> u32`** devuelve los errores del algoritmo.

**`mejor(&self) -> u32`** devuelve los errores del experto que menos ha fallado.

Usa `f64` para los pesos. Cada sesión tiene pocos cientos de rondas, así que los pesos no llegan a cero.

## Ejemplos

Es el ejemplo del tema, con tres expertos.

| Operación | Respuesta | Por qué |
|---|---|---|
| `inicio 3` | `ok` | |
| `predice 1 1 0` | `1` | 2 frente a 1 |
| `resultado 1` | `ok` | el tercero baja a ½ |
| `predice 1 0 1` | `1` | 1,5 frente a 1 |
| `resultado 0` | `ok` | error; bajan el primero y el tercero |
| `errores` | `1` | |
| `mejor` | `0` | el segundo no ha fallado |

Lleva el ejemplo hasta las seis rondas: `errores` da 3 y `mejor` da 2.

## Casos borde

- Un empate exacto predice 1.
- Con un solo experto, el algoritmo vota lo que él diga.
- Antes de la primera ronda, `errores` y `mejor` dan 0.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a tus funciones.

Si falla, vuelve a la sección «La mayoría ponderada y su garantía» del tema.
