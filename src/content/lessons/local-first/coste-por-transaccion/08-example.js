// Escritura masiva de datos reconstruibles: la sincronizacion al disco sobra.
const tx = db.transaction("cache", "readwrite", { durability: "relaxed" });

// Escritura de la unica copia de algo que el usuario acaba de crear.
const tx2 = db.transaction("docs", "readwrite", { durability: "strict" });
