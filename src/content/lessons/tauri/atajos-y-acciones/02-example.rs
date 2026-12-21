pub enum Accion { NuevoProyecto, Guardar, Buscar, Borrar, Preferencias }

impl Accion {
    fn titulo(&self) -> &str { /* … */ }
    fn atajo(&self) -> Option<&str> { /* … */ }
    fn disponible(&self, estado: &Estado) -> bool { /* … */ }
    async fn ejecutar(&self, app: &AppHandle) -> Result<(), Error> { /* … */ }
}
