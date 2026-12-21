use std::io::Read;
use std::net::TcpStream;

fn atender(mut conexion: TcpStream) {
    let mut buffer = [0u8; 1024];
    let n = conexion.read(&mut buffer).unwrap(); // el hilo se PARA aqui
    // ... procesar los n bytes ...
}
