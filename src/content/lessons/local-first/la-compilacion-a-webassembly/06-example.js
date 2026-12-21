// El mismo trabajo con la capa orientada a objetos: sin punteros a la vista
const db = new sqlite3.oo1.DB("/notas.sqlite3", "c");
const total = db.selectValue("SELECT count(*) FROM notas WHERE etiqueta = ?", "hoy");
db.transaction(() => {
  const st = db.prepare("INSERT INTO notas(texto, etiqueta) VALUES(?, ?)");
  try {
    for (const n of pendientes) { st.bind([n.texto, n.etiqueta]).stepReset(); }
  } finally {
    st.finalize(); // esto sigue siendo obligatorio: no hay recolector al otro lado
  }
});
