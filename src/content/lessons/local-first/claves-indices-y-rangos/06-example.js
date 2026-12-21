const notas = db.createObjectStore("notas", { keyPath: "id" });

// Indice simple
notas.createIndex("por_fecha", "creado");

// Indice unico: rechaza duplicados en escritura
notas.createIndex("por_uuid", "uuid", { unique: true });

// Indice compuesto: orden lexicografico por componentes
notas.createIndex("por_libreta_fecha", ["libreta", "creado"]);

// Indice multivalor: una entrada por cada elemento del array
notas.createIndex("por_etiqueta", "etiquetas", { multiEntry: true });
