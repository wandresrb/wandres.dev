pub struct Proyectos<'a>(pub &'a Connection);

impl Proyectos<'_> {
    // el nombre dice qué significa, no qué tabla toca
    pub fn recientes(&self, limite: u32) -> Result<Vec<Proyecto>> { /* … */ }
    pub fn abrir(&self, id: i64) -> Result<Option<Proyecto>> { /* … */ }
    pub fn archivar(&self, id: i64) -> Result<()> { /* … */ }

    // y las operaciones compuestas llevan su transacción dentro
    pub fn duplicar(&mut self, id: i64) -> Result<i64> {
        let tx = self.0.unchecked_transaction()?;
        // copiar el proyecto, sus ajustes y sus elementos — todo o nada
        tx.commit()?;
        Ok(nuevo_id)
    }
}
