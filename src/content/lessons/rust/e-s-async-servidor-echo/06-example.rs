use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:8080").await?;

    loop {
        let (mut socket, addr) = listener.accept().await?;

        // una tarea por conexion: el bucle sigue aceptando enseguida
        tokio::spawn(async move {
            let mut buf = [0u8; 1024];
            loop {
                let n = match socket.read(&mut buf).await {
                    Ok(0) => break,            // el cliente cerro
                    Ok(n) => n,
                    Err(e) => {
                        eprintln!("error leyendo de {addr}: {e}");
                        break;
                    }
                };
                if let Err(e) = socket.write_all(&buf[..n]).await {
                    eprintln!("error escribiendo a {addr}: {e}");
                    break;
                }
            }
        });
    }
}
