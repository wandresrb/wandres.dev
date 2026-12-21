# Opciones hasta el código

El proyecto ya trae `meson.options`, con `idioma`, `maximo` y `metricas`, y una plantilla, `config.hpp.in`, con cuatro líneas `#mesondefine`. `session.cpp` incluye `proyecto_config.hpp`, y usa esos valores así:

```cpp
#ifndef PROYECTO_VERSION
#define PROYECTO_VERSION "sin-version"
#endif

#ifdef METRICAS   // definido o no: no es 1 o 0
```

Escribe `meson.build` para que:

1. El proyecto se llame `tienda`, con versión `1.2.0`, en C++23.
2. Se compile en modo `release` por defecto, y en ese modo se definan `NDEBUG`.
3. Este proyecto use el idioma `en` por defecto, sin tocar `meson.options`.
4. Genere `proyecto_config.hpp` desde la plantilla, con `PROYECTO_VERSION` e `IDIOMA` como cadenas de C, `MAXIMO` como número, y `METRICAS` respetando el `#ifdef` de arriba. Los tres últimos salen de las opciones, y la versión, de `project`.
5. Declare el ejecutable `session`, con `session.cpp`.

| Operación | Respuesta |
|---|---|
| `version` | `1.2.0` |
| `idioma` | `en` |
| `maximo` | `25` |
| `metricas` | `no` |
| `asserts` | `quitados` si `NDEBUG` está definido, `activos` si no |
| `optimizado` | `si` si el compilador optimiza |

Solo cambias `meson.build`.
