// La forma del error es parte del contrato, no una nota en el README.
#[derive(thiserror::Error, Debug)]
enum RunnerError {
    #[error("no se encontró el ejecutable: {0}")]
    NotFound(String),
    #[error("el proceso excedió el tiempo límite")]
    Timeout,
    #[error("error de entrada/salida: {0}")]
    Io(#[from] std::io::Error),
}
