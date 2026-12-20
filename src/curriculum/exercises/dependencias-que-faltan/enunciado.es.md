# Las dependencias de un programa

`src/session.cpp` usa tres cosas de fuera:

- **hilos**, con `std::thread`;
- **`minilib`**, de la que necesita al menos la versión 2.0. Normalmente estaría en el sistema, pero el proyecto trae una copia en `subprojects/minilib/`, que expone la variable `minilib_dep`;
- **`wandres-cifrado`**, una biblioteca que casi nadie tiene instalada y sin la cual el programa funciona igual. Si está, el programa se compila con la macro `TIENE_CIFRADO`.

Escribe `meson.build` para que:

1. Los hilos se pidan como dependencia de Meson, no con banderas escritas a mano.
2. `minilib` se busque con su restricción de versión y use la copia de `subprojects/` si el sistema no la tiene.
3. `wandres-cifrado` sea opcional: si falta, el proyecto configura igual. `-DTIENE_CIFRADO` se pasa solo si se encontró.
4. El ejecutable `session`, en la raíz de `build/`, use `src/session.cpp` con las tres.

La operación `dep threads` lee lo que Meson encontró en `build/meson-info/intro-dependencies.json`.

Se prueba con `meson setup build --wrap-mode=nodownload` y `ninja -C build session`. Solo entra este `meson.build`.
