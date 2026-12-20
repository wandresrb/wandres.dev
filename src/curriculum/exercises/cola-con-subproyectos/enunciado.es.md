# Una cola con sus subproyectos

El programa usa dos bibliotecas que vienen en `subprojects/`:

- **`colas`**, descrita por `subprojects/colas.wrap`. Ya está extraída en `subprojects/colas-1.2/`, así que no hace falta red. Tiene la opción `capacidad`, que por defecto vale 4, y el subproyecto registra su dependencia con `meson.override_dependency`.
- **`registro`**, en `subprojects/registro/`. No tiene wrap y no registra nada. Expone dos variables: `registro_dep`, la de verdad, y `registro_falso_dep`, un doble para pruebas.

Escribe `meson.build` para que:

1. `colas` se pida con `dependency()`, sin nombrar el subproyecto, con la versión mínima 1.2 y `capacidad` igual a 8.
2. `registro` se tome del subproyecto, con su variable real.
3. El ejecutable `session`, en la raíz de `build/`, use `src/session.cpp` con las dos.

Se prueba con `meson setup build --wrap-mode=nodownload` y `ninja -C build session`. Solo entra este `meson.build`.
