# Proyecto, hito 6: un servidor async que no hace esperar

El buscador deja la terminal y se vuelve un servidor. Muchos clientes se conectan, cada uno manda una línea con su petición, y el servidor responde con otra. Algunos clientes tardan en mandar su línea. El servidor los atiende a todos en un solo hilo, y el que ya mandó su petición no espera al que todavía está escribiendo.

## La plataforma, ya escrita

`src/lib.rs` trae resueltos los hitos anteriores y una red simulada, porque el runner no tiene red ni tokio:

- **`Conexion::nueva(peticion, espera)`** es un cliente que va a mandar `peticion`. La línea no está lista enseguida: llega después de `espera` vueltas.
- **`conexion.leer()`** devuelve un futuro que da la línea cuando llega. Mientras tanto devuelve `Pending`.
- **`conexion.leer_bloqueando()`** da la misma línea, pero esperando en el sitio, como la lectura de std que bloquea el hilo.
- **`correr(tareas)`** es un ejecutor mínimo: llama por turnos a `poll` de cada tarea pendiente y devuelve cada salida, con el número de su tarea, en el orden en que terminan.
- **`block_on(tarea)`** corre una sola tarea hasta que termina.

En producción, todo esto lo pone un runtime como tokio, con conexiones de red de verdad.

## Lo que está fijo

Los tests usan solo esto, y estas firmas no cambian:

- **`Servidor::nuevo(corpus: &str) -> Servidor`** construye el servidor con el índice del corpus.
- **`async fn atender(&self, conexion: Conexion) -> String`** lee la petición y devuelve la respuesta.
- **`atender_todas(&self, conexiones: Vec<Conexion>) -> Vec<String>`** atiende todas a la vez y devuelve las respuestas en el orden en que terminan.

Y estas respuestas:

| Petición | Respuesta |
|---|---|
| `BUSCAR rust` | `OK 3`, y una línea `puntaje título` por resultado, en el orden de `buscar`: `"OK 3\n3 Rust\n1 Go\n1 Python"` |
| `BUSCAR java` | `OK 0` |
| `DOCUMENTOS` | `OK` y el número de documentos: `OK 4` |
| una orden que no existe, una línea vacía o `BUSCAR` sin nada | `ERROR`, un espacio y un motivo en una línea |

## Lo que defines tú

Este hito es de grado **Definir**. La necesidad está escrita a medias, y lo que falta lo decides tú:

- los tipos: cómo representas una petición entendida, un error y una respuesta, antes de convertirlos en texto;
- qué es un error y qué no: `buscar rust` en minúsculas, espacios de más, un `\r` al final, `DOCUMENTOS` con algo detrás, `BUSCAR ¿?` sin ninguna palabra;
- qué motivo da cada error.

Escribe tus decisiones como tests, en un `#[cfg(test)] mod` dentro de `src/lib.rs`. Se corren con `cargo test --lib`. La app no los cuenta: corre solo los de `tests/public.rs`. Son tu especificación de lo que la necesidad dejó abierto.

## Cómo se comprueba

La app corre los 13 tests de `tests/public.rs`. Los de `rust_proyecto_servidor_async` le dan al servidor clientes que tardan distinto y miran en qué orden salen las respuestas. Si el servidor espera a un cliente lento sin soltar el hilo, los rápidos salen tarde y el test falla.

Si fallan, vuelve a la clase «Muchas tareas en un hilo: el ejecutor».
