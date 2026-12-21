// Salir de un vestibulo: reemplazar en lugar de apilar.
pila.clear(); pila.add(Inicio)

// Evitar duplicados en la cima.
if (pila.lastOrNull() != destino) pila.add(destino)

// Cerrar un flujo de varios pasos.
pila.subList(indiceDelCarrito, pila.size).clear(); pila.add(Confirmacion)
