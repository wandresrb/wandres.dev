# Tu primer `meson.build`

Este proyecto tiene un programa pequeño, `session`, repartido en tres archivos. Además, en `antiguo/` quedó una versión vieja de `formato.cpp` que nadie borró.

Escribe `meson.build` para que:

1. El proyecto se llame `caja`, con versión `1.0.0`, y pida `meson_version: '>=1.3'`.
2. Compile con C++23, con la opción `cpp_std`. El programa lo comprueba: la operación `estandar` debe responder `c++23`.
3. Construya un ejecutable llamado `session` con `session.cpp`, `suma.cpp` y `formato.cpp`. Debe declararse en este `meson.build`, para que quede en la raíz de `build/`.
4. Use el `formato.cpp` de la raíz, no el de `antiguo/`.

Las operaciones son, una por línea:

| Operación | Respuesta |
|---|---|
| `estandar` | `c++23`, o `anterior` si el compilador no recibió ese estándar |
| `suma 2 3` | `5` |
| `marca hola` | `[hola]` |

Para probar en tu máquina:

```sh
meson setup build
ninja -C build session
./build/session
```

No hace falta tocar los archivos `.cpp`. Solo cambias `meson.build`.
