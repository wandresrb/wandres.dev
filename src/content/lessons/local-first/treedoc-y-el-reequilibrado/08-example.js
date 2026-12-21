// El contraejemplo minimo: las dos ordenaciones no producen el mismo documento
const doc = ["", "1", "11"];                 // arbol degenerado hacia la derecha

const insercion = { camino: [1, 1, 1], valor: "d" };   // emitida por una replica remota
const reequilibrado = (arbol) => reconstruirEquilibrado(arbol);  // renombra todos los caminos

// Camino A: primero la insercion, despues el reequilibrado
const a = reequilibrado(aplicar(doc, insercion));       // "d" existe y recibe un nombre nuevo

// Camino B: primero el reequilibrado, despues la insercion
const b = aplicar(reequilibrado(doc), insercion);       // el camino 1,1,1 ya no designa nada
