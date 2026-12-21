// El anti-patrón: campos que solo valen en ciertos estados
struct Conexion {
    estado: String,              // "conectando" | "conectada" | "cerrada"
    socket: Option<Socket>,      // solo si conectada... ¿o conectando?
    desde: Option<Instant>,      // solo si conectada
    motivo_cierre: Option<String>, // solo si cerrada
}
