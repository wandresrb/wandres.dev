# Devuelve el String en vez de perderlo

`src/lib.rs` tiene dos funciones. `cerrar` recibe una frase y debe devolverla terminada en punto: con `"Hola"` devuelve `"Hola."`, y con `"Ya llegamos."` la deja igual. Para eso le pasa la frase a `agregar_punto`.

El proyecto no compila. Al guardar, la app te muestra el error de `rustc`: es el E0382 de la clase, un valor que se usa después de moverse.

Antes de tocar nada, responde lo que pregunta la clase: ¿quién es el dueño de la frase en cada línea de `cerrar`? ¿Y en qué línea se libera el texto con el punto?

## Lo que hay que hacer

Arregla `src/lib.rs` para que la frase con su punto vuelva a `cerrar`. No uses `clone`: el arreglo es que `agregar_punto` devuelva lo que recibió.

## Cómo se comprueba

Los tests de `tests/public.rs` llaman a `cerrar` y comparan lo que devuelve. Uno de ellos usa `as_ptr()`, que da la dirección donde empieza el texto en el montón: es el `ptr` de la figura de la clase. El test comprueba que `cerrar` devuelve el mismo texto que recibió, con su punto, y no una copia.

Si falla, vuelve al paso «Pasar a una función también mueve» de la clase.
