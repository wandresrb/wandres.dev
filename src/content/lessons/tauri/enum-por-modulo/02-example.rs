// proyectos/error.rs
#[derive(thiserror::Error, Debug)]
pub enum ProyectoError {
    #[error("el proyecto {0} no existe")]
    NoExiste(ProyectoId),

    #[error("el proyecto {id} está bloqueado por otra ventana")]
    Bloqueado { id: ProyectoId },

    #[error("el formato del proyecto es de una versión más nueva ({encontrada})")]
    VersionFutura { encontrada: u32 },

    // De aquí para abajo, errores de otros que envolvemos
    #[error("error de entrada/salida")]
    Io(#[from] std::io::Error),

    #[error("el fichero del proyecto está corrupto")]
    Formato(#[from] serde_json::Error),
}
