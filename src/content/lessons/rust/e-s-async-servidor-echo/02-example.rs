use tokio::net::TcpListener;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:8080").await?;
    println!("escuchando en 127.0.0.1:8080");

    loop {
        // accept cede la tarea hasta que un cliente se conecta
        let (socket, addr) = listener.accept().await?;
        println!("conexion de {addr}");
        // ... aqui atenderemos el socket
        let _ = socket;
    }
}
