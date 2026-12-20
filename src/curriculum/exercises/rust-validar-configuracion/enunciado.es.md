# Validar un archivo de configuración

Un servidor pequeño arranca leyendo un archivo de configuración como este:

```text
nombre = tienda
puerto = 8080
hilos = 8
depurar = true
```

Lo escribe una persona a mano, así que puede venir con cualquier error. Antes de arrancar, el servidor tiene que leerlo y, si algo está mal, decir qué y en qué línea, para que quien lo escribió lo arregle sin adivinar.

Vas a escribir esa lectura. En un programa de línea de comandos, `main` leería el archivo del disco y le pasaría el texto a tu función. Aquí los tests le pasan el texto directamente.

## Lo que hay que escribir

Edita `src/lib.rs`. `Config` y `ErrorConfig` ya están escritos: no los cambies. Escribe el cuerpo de `leer_config`, que ahora es `todo!()`, un panic que dice «falta escribir esto».

**`leer_config(texto: &str) -> Result<Config, ErrorConfig>`** lee el archivo línea por línea, con `texto.lines()`. Las líneas se cuentan desde 1.

- Una línea vacía, o solo con espacios, se salta. Igual cuenta para el número de línea.
- Las demás tienen la forma `clave = valor`. Se parten en el primer `=`, y a la clave y al valor se les quitan los espacios de los bordes. `linea.split_once('=')` devuelve `Some((antes, después))` o `None` si no hay `=`, y `trim()` quita los espacios.
- Las claves válidas son cuatro:

| Clave | Valor | Si falta |
|---|---|---|
| `nombre` | cualquier texto | error |
| `puerto` | un `u16` distinto de 0 | error |
| `hilos` | un `u32` de 1 a 64 | vale 4 |
| `depurar` | `true` o `false` | vale `false` |

## Los errores

Cada línea se revisa en este orden, y la primera regla que falla da el error:

| Qué pasa | Error |
|---|---|
| la línea no tiene `=` | `SinIgual { linea }` |
| la clave no es una de las cuatro | `ClaveDesconocida { linea, clave }` |
| la clave ya apareció antes | `ClaveRepetida { linea, clave }`, con la línea de la segunda vez |
| el valor está vacío | `ValorVacio { linea, clave }` |
| `puerto` o `hilos` no se puede leer como `u16` o `u32` | `NoEsNumero { linea, clave }` |
| `puerto` es 0, o `hilos` no está entre 1 y 64 | `FueraDeRango { linea, clave }` |
| `depurar` no es `true` ni `false` | `NoEsBooleano { linea }` |

Si varias líneas tienen errores, se devuelve el de la primera: la lectura se detiene ahí. Solo cuando todas las líneas están bien se revisa lo que falta, primero `nombre` y después `puerto`, con `Falta { clave }`.

`leer_config` nunca hace panic: con cualquier texto devuelve `Ok` o `Err`.

## Ejemplos

| Archivo | Resultado |
|---|---|
| `"nombre = blog\npuerto = 3000"` | `Ok`, con `hilos` 4 y `depurar` `false` |
| `"nombre = tienda\npuerto 8080"` | `SinIgual { linea: 2 }` |
| `"nombre = tienda\n\nprueto = 8080"` | `ClaveDesconocida { linea: 3, clave: "prueto" }` |
| `"puerto = 70000\nnombre = tienda"` | `NoEsNumero { linea: 1, clave: "puerto" }` |
| `"nombre = tienda\npuerto = 0"` | `FueraDeRango { linea: 2, clave: "puerto" }` |
| `"hilos = 2\ndepurar = quizas"` | `NoEsBooleano { linea: 2 }` |
| `""` | `Falta { clave: "nombre" }` |

## Casos que suelen fallar

- `parse().unwrap()` en un número hace panic con `80a`. Convierte el error con `map_err` antes de `?`.
- `70000` es un número, pero no cabe en un `u16`: `parse::<u16>()` lo rechaza, y eso es `NoEsNumero`.
- Si guardas el error y sigues leyendo, te quedas con el último, no con el primero.
- Una clave repetida no reemplaza a la anterior: es un error.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman directo a `leer_config` y comparan el resultado entero, `Ok` o `Err`, con el esperado.

Si falla, vuelve a la sección «Un enum con los errores propios» de la clase «Propagar errores».
