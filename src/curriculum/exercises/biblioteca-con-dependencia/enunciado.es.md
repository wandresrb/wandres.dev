# Una biblioteca con su dependencia

El proyecto tiene sus cabeceras públicas en `include/motor/`, y su código en `src/`:

```text
├── include/motor/motor.hpp
├── src/motor.cpp
└── session.cpp
```

Escribe `meson.build` para que:

1. Use `library()` para construir `motor` con `src/motor.cpp`, y sea **estática** porque el proyecto fija `default_library=static` en `default_options`. Compila con C++23.
2. Declare `motor_dep` con `declare_dependency`, con el enlace, la carpeta `include` y la bandera `-DMOTOR_API=2`.
3. Declare el ejecutable `session`, con solo `session.cpp`, recibiéndolo todo por `dependencies`.

La bandera es para **quien usa** el motor: `motor.cpp` no debe verla.

| Operación | Respuesta |
|---|---|
| `area 3 4` | `12` |
| `api` | `2`: el valor de `MOTOR_API` en `session.cpp` |
| `interna` | `limpia` si `motor.cpp` no vio la bandera, `contaminada` si la vio |
| `tipo motor` | `static library` |
| `fuentes session` | `session.cpp` |
| `fuentes motor` | `motor.cpp` |
| `opcion default_library` | `static` |

Las tres últimas salen de `build/meson-info/`. Solo cambias `meson.build`.
