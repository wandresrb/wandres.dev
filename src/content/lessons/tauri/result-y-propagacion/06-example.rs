// error.rs
#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ErrorPayload {
    pub code: String,
    pub message: String,
}

// Una conversión por cada tipo de error que quieras propagar con ?
impl From<std::io::Error> for ErrorPayload {
    fn from(e: std::io::Error) -> Self {
        let code = match e.kind() {
            std::io::ErrorKind::NotFound => "NO_EXISTE",
            std::io::ErrorKind::PermissionDenied => "SIN_PERMISO",
            _ => "IO",
        };
        ErrorPayload { code: code.into(), message: e.to_string() }
    }
}

impl From<tauri::Error> for ErrorPayload { … }
impl From<crate::proyectos::ProyectoError> for ErrorPayload { … }
