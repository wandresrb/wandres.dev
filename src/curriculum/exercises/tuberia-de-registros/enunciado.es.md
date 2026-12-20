# Una tubería de registros

Un servidor deja un registro por petición: ruta, milisegundos y estado HTTP. `src/registro.hpp` trae el tipo. Escribe en `src/solution.hpp` estas tres funciones. Usa vistas de `<ranges>`.

1. **`primeros_fallos(rs, n, c)`:** los `ms` de las primeras `n` peticiones con estado 500 o mayor, en orden. Llama a `c.mira()` cada vez que examines un registro. Debe ser perezosa: si hay muchos registros y los fallos aparecen pronto, no examina todos. Recoge el resultado con un `for`, no con `ranges::to`: algunas bibliotecas recorren dos veces para saber el tamaño.
2. **`numera_fallos(rs)`:** una etiqueta `k:ruta` por cada petición con estado 500 o mayor, con `k` desde 1. Sin saltos en la numeración.
3. **`mas_lentas(rs, n)`:** los `ms` de las `n` peticiones más lentas, de mayor a menor. `rs` no se modifica. El tipo de retorno es `auto`: elige bien qué devuelves. Recorre `mas_lentas(registros, n)` el que llama, después de que tu función haya terminado.

Con `/a 10 200`, `/b 30 500`, `/c 20 503`, `/d 40 200`:

- `primeros_fallos` con `n = 1` da `30`;
- `numera_fallos` da `1:/b 2:/c`;
- `mas_lentas` con `n = 2` da `40 30`.

Edita `src/solution.hpp`. No cambies `src/registro.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
