// Antes: un grafo entero por registro, indexable pero caro de cruzar.
await store.put({ id, titulo, autor, bloques: [ /* miles de nodos */ ] });

// Despues: escalares para indexar arriba, carga util opaca abajo.
await store.put({ id, titulo, autorId: autor.id, cuerpo: codificar(bloques) });
