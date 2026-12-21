// Con actualizacion inmutable: el paso cuesta el camino, no el arbol
const siguiente = { ...estado, doc: { ...estado.doc, titulo: "otro" } }
siguiente.ajustes === estado.ajustes   // true  -> rama compartida, coste cero
siguiente.doc      === estado.doc      // false -> unico nodo realmente nuevo

// Con clon profundo: el paso cuesta el arbol entero, cada vez
const copiaCara = structuredClone(estado)  // O de n en tiempo Y en memoria
