// Mal: la interfaz muta su copia y avisa despues
proyeccion.notas.push(nueva);
db.crearNota(nueva);                        // si falla, nadie deshace nada

// Bien: intencion, marca provisional y confirmacion explicita
const marca = proyeccion.anadirProvisional(nueva);
db.crearNota(nueva).then(
  () => proyeccion.confirmar(marca),
  () => proyeccion.revertir(marca),
);
