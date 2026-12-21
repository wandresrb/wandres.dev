impl Servidor {
    pub fn nuevo(corpus: &str) -> Servidor
    pub async fn atender(&self, conexion: Conexion) -> String
    pub fn atender_todas(&self, conexiones: Vec<Conexion>) -> Vec<String>
}
