// error.rs — la frontera
impl From<ProyectoError> for ErrorPayload {
    fn from(e: ProyectoError) -> Self {
        use ProyectoError::*;
        let code = match &e {
            NoExiste(_)       => "PROYECTO_NO_EXISTE",
            Bloqueado { .. }  => "PROYECTO_BLOQUEADO",
            VersionFutura { .. } => "PROYECTO_VERSION_FUTURA",
            Io(io) => match io.kind() {
                std::io::ErrorKind::NotFound         => "NO_EXISTE",
                std::io::ErrorKind::PermissionDenied => "SIN_PERMISO",
                _ => "IO",
            },
            Formato(_) => "PROYECTO_CORRUPTO",
        };
        ErrorPayload { code: code.into(), message: e.to_string() }
    }
}
