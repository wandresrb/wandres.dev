# Reparte el proyecto en objetivos

Hoy todo se compila en un solo ejecutable. Quieres que dos programas compartan el motor, y que cada archivo del motor se compile **una sola vez**.

Escribe `meson.build` para que el grafo quede así:

```text
 motor.cpp ───► motor.o ───┐
                           ├──► libmotor.a ──┬──► session
 formato.cpp ─► formato.o ─┘                 └──► herramienta
```

1. Una biblioteca **estática** llamada `motor`, con `motor.cpp` y `formato.cpp`.
2. Un ejecutable `session`, con solo `session.cpp`, enlazado con `motor`.
3. Un ejecutable `herramienta`, con solo `herramienta.cpp`, enlazado con `motor`. Todavía no compila, así que debe quedar fuera de la compilación normal: `build_by_default: false`.
4. Compila con C++23 y declara `session` en este `meson.build`, para que quede en la raíz de `build/`.

`ninja -C build session` funciona aunque `herramienta.cpp` tenga un error, porque ese archivo no está en el subgrafo de `session`. Un `ninja -C build` a secas también debe funcionar.

El programa lee lo que Meson sabe del proyecto en `build/meson-info/intro-targets.json`:

| Operación | Respuesta |
|---|---|
| `area 3 4` | `12`, calculado por el motor |
| `objetivos` | los nombres de los objetivos, en orden alfabético |
| `tipo motor` | el tipo del objetivo: `static library` |
| `fuentes motor` | sus fuentes, sin ruta y en orden alfabético |
| `por-defecto herramienta` | `si` o `no`: si entra en la compilación normal |
| `afecta formato.cpp` | qué objetivos se rehacen si cambia ese archivo |

`afecta` sale del grafo: el objetivo que compila ese archivo y, si es la biblioteca, también los programas que se enlazan con ella.

Solo cambias `meson.build`.
