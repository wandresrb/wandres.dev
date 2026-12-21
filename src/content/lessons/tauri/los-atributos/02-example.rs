// El encabezado estándar del proyecto para un struct que cruza
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ProyectoResumen {
    pub id: ProyectoId,
    pub nombre: String,
    pub numero_ficheros: usize,      // llega como numeroFicheros
    pub creado_en_ms: i64,           // la unidad, en el nombre. Nivel 17.4
    pub descripcion: Option<String>, // sale siempre, con null. Nivel 17.3
}

// Y para un enum
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
#[serde(tag = "tipo", rename_all = "camelCase")]
pub enum EstadoIndexado {
    Cargando,
    Listo { ficheros: usize },
    Fallo { code: String, message: String },
}
