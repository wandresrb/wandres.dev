// Preparar una vez, ejecutar muchas, dentro de una sola transaccion
const st = db.prepare("UPDATE documentos SET archivado = 1 WHERE id = ?");
db.transaction(() => {
  try { for (const id of ids) st.bind(1, id).stepReset(); }
  finally { st.finalize(); }
});
