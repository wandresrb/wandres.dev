# Contar palabras en paralelo, archivo por archivo

Una biblioteca digitalizó su catálogo: cientos de archivos de texto. Quieren saber cuántas palabras tiene cada archivo y cuántas veces aparece cada palabra en todo el catálogo. Contarlos uno detrás de otro usa un solo núcleo del computador. Vas a repartirlos entre varios hilos.

Aquí los «archivos» ya están en memoria: cada uno es un `Archivo` con su `nombre` y su `texto`.

## Lo que hay que escribir

Edita `src/lib.rs`. `palabras` ya está escrita: es la de la unidad 7, que corta el texto en tramos de letras y los pasa a minúsculas.

**`contar_en_paralelo(archivos: Vec<Archivo>, hilos: usize) -> Conteo`** cuenta todos los archivos usando como mucho `hilos` hilos a la vez. `hilos` es al menos 1, y puede haber muchos más archivos que hilos, o menos.

`Conteo` tiene dos campos:

- **`por_archivo`**: un par `(nombre, cantidad de palabras)` por archivo, **en el orden en que llegaron los archivos**, no en el que terminaron los hilos.
- **`frecuencias`**: cuántas veces aparece cada palabra sumando todos los archivos.

Cada archivo lo cuenta un solo hilo, una sola vez.

## Ejemplo

Con `hilos = 2` y estos archivos:

| nombre | texto |
|---|---|
| `a.txt` | `El río suena.` |
| `b.txt` | `Lleva agua` |
| `c.txt` | `el río` |

| Campo | Resultado |
|---|---|
| `por_archivo` | `[("a.txt", 3), ("b.txt", 2), ("c.txt", 2)]` |
| `frecuencias` | `el: 2, río: 2, suena: 1, lleva: 1, agua: 1` |

## Antes de escribir, decide quién escribe qué

Es la pregunta del último paso de la clase. Tres cosas se comparten o se reparten aquí:

- **Los archivos pendientes.** Con menos hilos que archivos, cada hilo toma uno, lo cuenta y vuelve por otro. Todos sacan de la misma lista, así que esa lista sí la escriben varios.
- **Las cuentas.** Cada hilo puede contar en lo suyo y entregarlo al terminar, o todos pueden escribir en una tabla compartida. Las dos cosas dan el resultado correcto si se hacen bien; una pide un candado por cada palabra y la otra ninguno.
- **El orden de `por_archivo`.** Los hilos terminan en cualquier orden. Lo que entrega cada uno tiene que decir de qué archivo viene.

## Lo que comprueban los tests

- Con 1 hilo, con más hilos que archivos y sin archivos, el resultado es el mismo que contando de a uno.
- 40 archivos con 4 hilos dan lo mismo que contando de a uno.
- Ninguna suma se pierde: 8 archivos con 20 000 veces la misma palabra, contados por 4 hilos, dan 160 000.
- `por_archivo` respeta el orden de entrada aunque el primer archivo sea enorme y termine último, y aunque dos archivos se llamen igual.

## Casos que suelen fallar

- Darle a cada hilo todos los archivos: cada archivo se cuenta tantas veces como hilos haya.
- Sumar en una tabla compartida leyendo con un `lock()` y escribiendo con otro: entre los dos, otro hilo escribe y su suma se pierde. Es el contador de visitas de la clase.
- Guardar `por_archivo` en el orden en que terminan los hilos.
- Quedarse con el candado de la lista de pendientes mientras se cuenta un archivo. El resultado sale bien, pero los hilos cuentan de a uno: es como no tener hilos.

## Cómo se comprueba

Al guardar, la app corre `tests/public.rs`. Si falla un test de `rust_arc_mutex`, vuelve al paso «Un candado en cada línea no basta»; si falla uno de `rust_canales`, al paso «El canal se cierra cuando se va el último Sender».
