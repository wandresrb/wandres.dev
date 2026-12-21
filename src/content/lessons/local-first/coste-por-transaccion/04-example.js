// Alcance excesivo: bloquea autores y adjuntos sin necesitarlos.
db.transaction(["docs", "autores", "adjuntos"], "readwrite");

// Alcance minimo: solo lo que se escribe de verdad.
db.transaction("docs", "readwrite");
