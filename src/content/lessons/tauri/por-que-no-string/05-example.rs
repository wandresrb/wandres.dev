#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ErrorPayload {
    /// estable, en mayúsculas, para que el frontend decida
    pub code: String,
    /// para el registro y para el desarrollador, no para el usuario
    pub message: String,
}
