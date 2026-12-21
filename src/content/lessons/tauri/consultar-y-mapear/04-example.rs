// preparar fuera del bucle, ejecutar dentro
let mut st = conn.prepare("INSERT INTO evento (proyecto_id, tipo, en) VALUES (?1, ?2, ?3)")?;
for e in eventos {
    st.execute((e.proyecto_id, &e.tipo, e.en))?;
}
