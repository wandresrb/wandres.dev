// mal: la cadena se pega dentro de la consulta
let sql = format!("SELECT * FROM proyecto WHERE nombre = '{}'", nombre);

// bien: el valor viaja aparte y nunca se interpreta como consulta
let mut st = conn.prepare("SELECT id, nombre FROM proyecto WHERE nombre = ?1")?;
let filas = st.query_map([&nombre], |f| Ok(Proyecto {
    id: f.get(0)?,
    nombre: f.get(1)?,
}))?;
