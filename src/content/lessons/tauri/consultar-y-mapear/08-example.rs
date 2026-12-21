impl Proyecto {
    // una sola definición de cómo se lee un proyecto de una fila
    fn de_fila(f: &rusqlite::Row) -> rusqlite::Result<Self> {
        Ok(Self {
            id: f.get("id")?,
            nombre: f.get("nombre")?,
            creado_en: f.get("creado_en")?,
        })
    }
}
