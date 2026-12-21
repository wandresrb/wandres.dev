// Nodo raiz: instrumenta la fuente, jamas el componente que no pinto.
const cancelar = store.subscribe((s) => console.log('escritura', s.total))

// Si esto no imprime nada al interactuar, el fallo es anterior a la reactividad:
// el manejador no se enlazo, una guarda corto antes, o escribiste en otra instancia.
