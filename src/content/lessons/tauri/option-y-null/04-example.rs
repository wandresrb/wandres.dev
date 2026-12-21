#[derive(serde::Deserialize)]
pub struct ActualizarProyecto {
    pub nombre: Option<String>,
    // Option de Option: fuera dice si vino la clave, dentro si traía valor
    #[serde(default, deserialize_with = "doble_option")]
    pub descripcion: Option<Option<String>>,
}
