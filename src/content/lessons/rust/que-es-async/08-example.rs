use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let escucha = TcpListener::bind("127.0.0.1:8080").await?;
    loop {
        let (conexion, _) = escucha.accept().await?;
        tokio::spawn(async move { atender(conexion).await }); // una TAREA, no un hilo
    }
}
