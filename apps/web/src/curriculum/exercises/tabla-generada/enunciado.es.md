# Una tabla generada en el build

El proyecto guarda los colores en dos archivos de datos, `datos/base.txt` y `datos/extra.txt`. `gen/gen_tabla.cpp` es un programa que lee esos archivos y escribe el código de una tabla:

```text
gen_tabla salida.hpp salida.cpp entrada...
```

`src/session.cpp` incluye `tabla.hpp`, que define `tabla` y `filas`, y `config_tabla.h`, que define `TABLA_VERSION` y `TABLA_MAX`.

Escribe `meson.build` para que:

1. `config_tabla.h` se genere al configurar, sin archivo de entrada, con `TABLA_VERSION` como texto entre comillas, igual a la versión del proyecto, y `TABLA_MAX` como el entero 16. No escribas la versión dos veces.
2. `gen_tabla` se compile como programa del propio build.
3. Un objetivo a medida produzca `tabla.hpp` y `tabla.cpp` a partir de **los dos** archivos de datos, corriendo `gen_tabla`.
4. El ejecutable `session` use `src/session.cpp` y lo generado, en la raíz de `build/`.

Si cambias un color y compilas otra vez, la tabla debe regenerarse sola.

El programa se prueba con `meson setup build` y `ninja -C build session`. Solo entra este `meson.build`.
