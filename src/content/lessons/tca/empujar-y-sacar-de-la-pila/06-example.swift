// Volver a la raíz: vaciar la colección
state.camino.removeAll()

// Retroceder exactamente dos pantallas
state.camino.removeLast(2)

// Truncar por identidad: conservar hasta ese elemento inclusive
state.camino.pop(to: idDelCatalogo)

// Truncar por identidad: retirar ese elemento y todo lo que hay encima
state.camino.pop(from: idDelPaso2)
