// Leer es mirar: no hay await, no hay estado de carga.
const titulo = store.getCell("docs", "d17", "titulo");

// Escribir dispara oyentes de forma sincrona dentro de la transaccion.
store.transaction(() => {
  store.setCell("docs", "d17", "titulo", "Nuevo titulo");
  store.setValue("ultimaEdicion", Date.now());
});

// La observacion se declara sobre una coordenada del modelo.
store.addCellListener("docs", "d17", "titulo", (_s, _t, _r, _c, nuevo) => {
  pintarTitulo(nuevo);
});

// Y la persistencia es una capa aparte, conectada explicitamente.
await persistidor.startAutoSave();
