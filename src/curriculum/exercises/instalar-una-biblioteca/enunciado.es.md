# Instalar una biblioteca

El proyecto `saludo` compila, pero no instala nada. El prefijo es `/opt/wandres` y `libdir` es `lib`, y están fijados en `project()`: no los cambies.

Escribe `meson.build` para que, relativo al prefijo, se instale esto:

| Qué | Dónde |
|---|---|
| la biblioteca estática `saludo` | `lib/libsaludo.a` |
| el programa `saluda`, de `src/saluda.cpp` | `bin/saluda` |
| `include/saludo.hpp` | `include/saludo/saludo.hpp` |
| `datos/saludos.txt` | `share/saludo/saludos.txt` |
| la carpeta `datos/temas` | `share/saludo/temas` |
| un archivo de pkg-config generado | `lib/pkgconfig/saludo.pc` |

`session` se compila, pero no se instala. Usa `get_option('datadir')`: ninguna ruta de instalación debe ser absoluta.

La operación `destino <nombre>` no instala nada: lee `build/meson-info/intro-installed.json`, que dice adónde iría cada archivo. Para instalar de verdad sin permisos, usa `meson install -C build --destdir /tmp/saludo`.

Se prueba con `meson setup build` y `ninja -C build session`. Solo entra este `meson.build`.
