#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Proyecto {
    pub id: ProyectoId,
    // por defecto: sale siempre, con null cuando no hay
    pub descripcion: Option<String>,
    // con esto: si no hay, la clave no aparece
    #[serde(skip_serializing_if = "Option::is_none")]
    pub ultima_apertura: Option<String>,
}
