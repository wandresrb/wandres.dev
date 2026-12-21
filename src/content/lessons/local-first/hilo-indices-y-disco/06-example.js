// Cada put sobre este almacen escribe en cuatro sitios: el almacen y tres indices.
const store = db.createObjectStore("docs", { keyPath: "id" });
store.createIndex("porAutor", "autorId");
store.createIndex("porFecha", "actualizado");
store.createIndex("porEtiqueta", "etiquetas", { multiEntry: true });

// Y este registro genera 1 + 1 + 1 + 12 = 15 inserciones.
store.put({ id: 7, autorId: 3, actualizado: Date.now(), etiquetas: docEtiquetas12 });
