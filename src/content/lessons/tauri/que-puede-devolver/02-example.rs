// Devuelve lo que la pantalla necesita, no lo que el tipo tiene.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProyectoResumen {
    pub id: ProyectoId,
    pub nombre: String,
    pub ficheros: usize,
    pub modificado: String,
}
