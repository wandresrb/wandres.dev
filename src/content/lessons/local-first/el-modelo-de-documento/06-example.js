// Un cambio puede llevar metadatos, igual que un commit.
const v2 = A.change(v1, { message: "marcar la primera tarea" }, (d) => {
  d.tareas[0].lista = true;
  d.hechas.increment(1);
});

// Fusionar dos documentos con historias divergentes.
const fusionado = A.merge(v2, otroDocumento);

// Serializar y recuperar: el binario contiene el valor y la historia.
const bytes = A.save(fusionado);
const recuperado = A.load(bytes);
