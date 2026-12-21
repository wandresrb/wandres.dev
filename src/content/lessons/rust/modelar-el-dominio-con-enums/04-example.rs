struct Socket;
use std::time::Instant;

enum Conexion {
    Conectando { intento: u8 },
    Conectada { socket: Socket, desde: Instant },
    Cerrada { motivo: String },
}

impl Conexion {
    // una transicion consume el estado y devuelve el siguiente
    fn confirmar(self, socket: Socket) -> Conexion {
        match self {
            Conexion::Conectando { .. } => Conexion::Conectada { socket, desde: Instant::now() },
            // desde cualquier otro estado, confirmar no tiene sentido: no transita
            otro => otro,
        }
    }
}
