use std::net::TcpListener;
use std::thread;

fn main() -> std::io::Result<()> {
    let escucha = TcpListener::bind("127.0.0.1:8080")?;
    for conexion in escucha.incoming() {
        let conexion = conexion?;
        thread::spawn(move || atender(conexion)); // un hilo por conexion
    }
    Ok(())
}
