# Repara el tablero

Heredas `tablero`, un proyecto que no compila, y el `meson.build` de la raíz tiene varios fallos. Unos los verás en el primer error de Meson. Otros no dan ningún error: el proyecto compila y hace otra cosa. Repáralo uno a uno. Solo se edita el `meson.build` de la raíz.

Lo que debe cumplir el proyecto al terminar:

1. Compila con **C++23**: `src/session.cpp` usa `<expected>`.
2. La **versión** que muestra el programa sale de la que declara `project()`, sin repetirla.
3. El **límite** de los contadores sale de la opción `limite` de `meson.options`.
4. `pruebas/meson.build`, que no debes tocar, usa la variable `contadores_dep`.
5. La biblioteca y quien la usa ven **la misma definición de `Contador`**. `include/contadores.hpp` cambia de tamaño según la macro `CONTADORES_ANCHO_64`, y este proyecto la quiere siempre definida.
6. Hay un ejecutable `session` en la raíz de `build/`, y Meson conoce la prueba `contadores`.

El programa responde a una operación por línea:

| Operación | Respuesta |
|---|---|
| `version` | la versión del proyecto |
| `limite` | el valor con que satura un contador |
| `abi` | `coincide` si el programa y la biblioteca ven el mismo `Contador`, `distinto` si no |
| `suma n` | suma `n` al contador y responde su valor, o el error si `n` es negativo |
| `pruebas` | cuántas pruebas llamadas `contadores` declara el proyecto |

Un consejo: arregla los errores de arriba abajo, volviendo a configurar después de cada uno. Cuando compile, corre los casos de ejemplo: ahí aparecen los fallos que no dan error.
