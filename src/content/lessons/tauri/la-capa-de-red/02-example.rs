pub enum Destino {
    ProyectosRecientes { limite: u32 },
    Proyecto { id: ProyectoId },
    SubirAdjunto { proyecto: ProyectoId },
    RefrescarSesion,
}

impl Destino {
    fn url(&self, base: &Url) -> Url { /* … */ }
    fn metodo(&self) -> Method { /* … */ }
    fn lleva_testigo(&self) -> bool { !matches!(self, Destino::RefrescarSesion) }
    fn se_puede_reintentar(&self) -> bool { self.metodo().is_safe() }
}
