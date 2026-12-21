pub enum ErrorRed {
    SinConexion,                    // «sin conexión» — nivel 48.3
    TiempoAgotado,                  // «está tardando; ¿reintentar?»
    NoAutorizado,                   // pedir credenciales — nivel 38.4
    Servidor { codigo: u16 },       // «algo va mal en el servicio»
    Certificado,                    // el mensaje del nivel 48.4
    Aplicacion { mensaje: String }, // lo que tu servicio explique
}
