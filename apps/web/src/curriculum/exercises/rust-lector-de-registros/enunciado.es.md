# Un lector de registros que presta del búfer

Un servicio escribe su registro en un archivo de texto, una línea por evento. Lo cargas entero en un `String` y quieres recorrerlo, filtrarlo y buscar en él sin copiar ni una línea: cada registro que devuelvas apunta a un trozo de ese texto.

## Qué es un registro

Una línea es un registro si tiene esta forma:

```text
NIVEL origen: mensaje
```

- `NIVEL` es `INFO`, `WARN` o `ERROR`, en mayúsculas, y lo sigue un espacio.
- `origen` es una palabra sin espacios, y no puede estar vacía. Termina en el primer `": "` de la línea.
- `mensaje` es todo lo que va después de ese `": "`, sin los espacios del principio ni del final. Puede contener otros `": "`.

Cualquier otra línea no es un registro y se salta: líneas vacías, comentarios que empiezan con `#`, niveles desconocidos o en minúsculas, líneas sin `": "`. Las líneas pueden terminar en `\r\n` en lugar de `\n`, y la última puede no tener salto.

## Lo que hay que escribir

Edita `src/lib.rs`. Los structs y las firmas ya están, con sus vidas: tu trabajo es el cuerpo.

**`Lector::siguiente(&mut self) -> Option<Registro<'a>>`** devuelve el siguiente registro del texto y avanza, o `None` cuando no quedan. El lector solo guarda `resto`, lo que falta por leer: cada llamada corta líneas del principio de `resto` hasta encontrar un registro. `str::split_once` y `str::trim_end` te sirven.

**`de_nivel(texto, nivel) -> Vec<Registro<'a>>`** devuelve, en orden, los registros de ese nivel.

**`mensaje_mas_largo(texto) -> Option<&str>`** devuelve el mensaje más largo, en bytes, de todos los registros. Si empatan, el primero. Si no hay registros, `None`.

Con este texto:

```text
INFO red: conectado a 10.0.0.2
WARN disco: 91% usado

# reinicio manual
ERROR red: sin respuesta de 10.0.0.2
DEBUG cache: 30 entradas
ERROR sin dos puntos
INFO auth: sesión abierta: ada
```

| Llamada | Resultado |
|---|---|
| `siguiente()` cuatro veces | `INFO red`, `WARN disco`, `ERROR red`, `INFO auth`, y después `None` |
| el mensaje del cuarto | `"sesión abierta: ada"` |
| `de_nivel(texto, "ERROR")` | un registro: `ERROR red` |
| `mensaje_mas_largo(texto)` | `Some("sin respuesta de 10.0.0.2")` |

## Casos que suelen fallar

- Devolver `None` en la primera línea que no es un registro. `None` quiere decir que el texto se acabó; una línea mala se salta.
- Cortar en el último `": "` en lugar del primero.
- Dejar el `\r` o los espacios del final dentro del mensaje.
- Una función auxiliar que recibe `&self` y devuelve un `Registro` sin decir su vida. El compilador ata el resultado a `self`, y al devolverlo desde `siguiente` el error dice «lifetime may not live long enough»: `siguiente` prometió un `Registro<'a>` y le das uno atado al lector. El registro sale del texto, así que su vida es `'a`.

## Cómo se comprueba

Los 13 tests de `tests/public.rs` llaman directo a tus funciones. Además de lo que devuelven, comprueban tres cosas de las vidas: que puedes tener dos registros a la vez, que los registros siguen sirviendo cuando el lector ya no existe, y que el `nivel` que pasas a `de_nivel` puede morir antes que los registros que encontró.

Si falla un test de vidas, vuelve a la clase «Structs que prestan».
