# Una cita que apunta a su línea

`src/lib.rs` tiene un struct `Cita` que guarda dos trozos de una línea como `"Ada Lovelace: la máquina no origina nada"`: el autor, antes de `": "`, y el texto, después. No copia nada: los dos campos son `&str` que apuntan dentro de la línea.

El cuerpo de `nueva` y el de `texto` ya están escritos. Lo que falta son las vidas, y por eso el proyecto no compila: `rustc` responde con el E0106 en los dos campos del struct.

1. Dale al struct una vida, y úsala en los dos campos.
2. Repite la vida en el `impl`, y di en `nueva` que la `Cita` que devuelve presta de `linea`.
3. Decide la firma de `texto()`. Hoy la vida del resultado no se escribe, así que el compilador la completa con una regla de la clase. Pregúntate de qué presta de verdad el texto: ¿de la `Cita` o de la línea?

| Línea | `autor` | `texto` |
|---|---|---|
| `"Ada Lovelace: la máquina no origina nada"` | `"Ada Lovelace"` | `"la máquina no origina nada"` |
| `"Grace Hopper: hora: ahora"` | `"Grace Hopper"` | `"hora: ahora"` |
| `"sin firma"` | `""` | `"sin firma"` |

## Si no compila otra vez

Si el error señala `tests/public.rs` y dice que `cita` «does not live long enough», la firma de `texto()` ata el resultado a la `Cita`. El test guarda el texto, deja morir la cita y sigue usando el texto: eso solo es posible si el texto presta de la línea.

## Cómo se comprueba

La app compila y corre los 6 tests de `tests/public.rs`. Cuatro revisan cómo se parte la línea, y uno de ellos comprueba que el texto apunta dentro de la línea que recibiste. Los otros dos llaman a `texto()`, y uno de ellos usa el resultado después de que la cita ya no existe.
