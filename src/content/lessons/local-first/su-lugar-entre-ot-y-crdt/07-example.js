// Lo que cambia al adoptarlo no es la API, es el modelo de persistencia
guardar(documento);        // antes: volcar la estructura completa del CRDT
anexar(eventosNuevos);     // ahora: anadir al final del registro de eventos

// Y lo que aparece nuevo es una pregunta de producto
// cuanta historia conservas, y donde la cortas si decides cortarla
