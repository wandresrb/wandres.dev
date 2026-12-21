struct Conexion {
    conectada: bool,
    token: Option<String>,   // solo valido si conectada es true
    error: Option<String>,   // solo valido si conectada es false
}
