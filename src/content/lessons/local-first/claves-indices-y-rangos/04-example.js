const eventos = db.createObjectStore("eventos", {
  keyPath: "id",
  autoIncrement: true,
});

eventos.put({ texto: "uno" });   // id 1, escrito dentro del objeto
eventos.put({ texto: "dos" });   // id 2
eventos.delete(2);                // el contador no retrocede
eventos.put({ texto: "tres" });  // id 3, el hueco 2 no se reutiliza
eventos.put({ id: 900, texto: "manual" });
eventos.put({ texto: "cuatro" }); // id 901, el contador salto
