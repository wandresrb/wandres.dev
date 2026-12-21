# Una memoria sombra de juguete

Vas a escribir la idea de AddressSanitizer sobre direcciones simuladas: no se reserva memoria de verdad, solo se lleva la cuenta. `src/memoria.hpp` trae las constantes. Escribe en `src/solution.hpp`:

1. **`Sombra::reserva(n)`:** devuelve la dirección de un bloque de `n` bytes, con `n` de 1 en adelante. El primer bloque empieza en `kBase + kZonaRoja`. Cada bloque deja antes `kZonaRoja` bytes, y el siguiente empieza tras redondear el tamaño hacia arriba a múltiplo de 8. Si hay un bloque que ya salió de la cuarentena y su tamaño redondeado es el mismo, se reutiliza el que salió primero.
2. **`Sombra::sombra(dir)`:** el byte de sombra del grupo de 8 bytes que contiene `dir`. Vale `0` si el grupo se puede usar entero, `k` si solo los primeros `k` bytes, `kLiberada` si se liberó y `kRoja` en cualquier otro sitio.
3. **`Sombra::libera(dir)`:** devuelve `ok`, marca el bloque como liberado y lo pone en cuarentena. Si ya estaba liberado, `double-free`. Si `dir` no es el principio de ningún bloque, `bad-free`. Solo los últimos `kCuarentena` bloques liberados están en cuarentena: al entrar uno más, el más antiguo sale y queda listo para reutilizarse.
4. **`Sombra::lee(dir, t)`:** comprueba una lectura de `t` bytes, de 1 a 8. Devuelve `ok`, `heap-use-after-free` si toca un grupo liberado o `heap-buffer-overflow` en otro caso. **Una lectura puede cruzar de un grupo al siguiente**: comprueba los dos.
5. **`mediana(v)`:** el elemento `v[n / 2]` tras ordenar, como en la clase.
6. **`percentil(v, p)`:** por rango más cercano: la posición `⌈p × n / 100⌉`, contando desde 1, tras ordenar.

Un bloque de 12 bytes tiene sombra `00 04`. Con ese bloque en `d`, `lee(d + 8, 4)` da `ok` y `lee(d + 12, 1)` da `heap-buffer-overflow`.

Edita `src/solution.hpp`. No cambies `src/memoria.hpp`. Los casos que se comprueban están en `tests/public.cpp`: léelo.
