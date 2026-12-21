// Clave en linea: el motor lee la propiedad isbn del objeto
const libros = db.createObjectStore("libros", { keyPath: "isbn" });
libros.put({ isbn: "978-84", titulo: "Rayuela" });

// Clave fuera de linea: el valor no sabe cual es su clave
const miniaturas = db.createObjectStore("miniaturas");
miniaturas.put(unBlob, "portada-978-84");
