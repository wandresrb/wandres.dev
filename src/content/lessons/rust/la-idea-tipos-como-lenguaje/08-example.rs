enum Conexion {
    Desconectada { error: Option<String> },
    Conectada { token: String },
}
