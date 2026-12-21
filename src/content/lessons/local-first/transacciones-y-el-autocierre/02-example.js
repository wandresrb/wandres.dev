// Alcance de un solo almacen, solo lectura
const lectura = db.transaction("notas", "readonly");

// Alcance multiple y escritura, con durabilidad relajada
const escritura = db.transaction(["notas", "adjuntos"], "readwrite", {
  durability: "relaxed",
});

escritura.oncomplete = () => console.log("comprometida");
escritura.onabort = () => console.warn("revertida", escritura.error);
