// Antipatron: el borrador vive justo lo que dura el riesgo del que protege
sessionStorage.setItem("borrador", texto);

// Correcto: escritura atomica en un almacen que sobrevive al cierre
const tx = db.transaction("borradores", "readwrite");
await tx.objectStore("borradores").put({ id, texto, actualizado: Date.now() });
await tx.done; // o falla entera, o no falla
