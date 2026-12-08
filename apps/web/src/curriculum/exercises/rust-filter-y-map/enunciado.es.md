# Saca los errores de un registro

Un programa escribe un registro: una línea por suceso, y cada línea empieza con su tipo.

```text
INFO: arranque
ERROR: disco lleno
AVISO: memoria alta
ERROR: red caída
```

`src/lib.rs` tiene dos funciones que reciben esas líneas. Escribe cada una con una sola cadena de iteradores, sin `for` ni `push`, como en la clase.

**`errores(lineas: &[&str]) -> Vec<String>`** devuelve el mensaje de cada línea que empieza con `ERROR: `, sin ese prefijo y en el mismo orden. Con el registro de arriba da `["disco lleno", "red caída"]`.

- `filter` se queda con las líneas que empiezan con `ERROR: `. `linea.starts_with("ERROR: ")` lo dice.
- `map` convierte cada una en su mensaje. `ERROR: ` mide 7 bytes, así que `&linea[7..]` es el resto de la línea, y `.to_string()` lo vuelve un `String`.
- `collect` arma el `Vec`.

**`cuantos_avisos(lineas: &[&str]) -> usize`** cuenta las líneas que empiezan con `AVISO: `. Aquí no hace falta un `Vec`: termina la cadena con `count()`.

Una línea como `ERRORES: 0` no es un error: no empieza con `ERROR: `.

Guarda y la app corre los tests de `tests/public.rs`.
