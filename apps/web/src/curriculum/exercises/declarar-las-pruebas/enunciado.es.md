# Declarar las pruebas

El proyecto tiene una biblioteca `calc`, el ejecutable `session` ya declarado y tres programas de prueba en `pruebas/`. Falta decirle a Meson cómo se corren.

Declara un ejecutable por programa, `rapida`, `lenta` e `informe`, enlazados con `calc`, y estas cuatro pruebas:

| Prueba | Programa | Argumentos | Suite | Lo demás |
|---|---|---|---|---|
| `suma` | `rapida` | `suma` | `rapida` | |
| `resta` | `rapida` | `resta` | `rapida` | |
| `informe` | `informe` | | `rapida` | escribe TAP, no un código de salida |
| `integral` | `lenta` | | `lenta` | tarda cerca de un minuto y usa un archivo compartido: no puede correr junto a otra prueba |

Da a `integral` un tiempo límite de 120 segundos.

La operación `prueba <nombre>` no corre la prueba: lee cómo quedó declarada en `build/meson-info/intro-tests.json`. Para verla correr, usa `meson test -C build`.

Se prueba con `meson setup build` y `ninja -C build session`. Solo entra este `meson.build`.
