// Tres mutaciones, una sola notificacion y un solo buffer
doc.transact(() => {
  doc.getArray("tareas").push([{ id: "t1" }]);
  doc.getMap("meta").set("modificado", Date.now());
  doc.getText("cuerpo").insert(0, "nueva linea\n");
}, "edicion-usuario");

// Sin transaccion explicita: tres transacciones implicitas,
// tres rondas de observadores y tres buffers de red
doc.getArray("tareas").push([{ id: "t2" }]);
doc.getMap("meta").set("modificado", Date.now());
