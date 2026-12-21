// Al aplicar lo que llega de la red, marcamos el origen
doc.on("update", (update, origin) => {
  if (origin === conexion) return; // no reenviar lo que acaba de llegar
  conexion.enviar(update);
});

conexion.alRecibir((update) => Y.applyUpdate(doc, update, conexion));
