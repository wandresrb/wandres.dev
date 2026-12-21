use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;

async fn saludar(mut socket: TcpStream) -> std::io::Result<()> {
    let mut buf = [0u8; 1024];

    // read llena el buffer y devuelve cuantos bytes leyo
    let n = socket.read(&mut buf).await?;
    if n == 0 {
        return Ok(()); // el otro extremo cerro: EOF
    }

    // write_all insiste hasta escribir todos los bytes
    socket.write_all(&buf[..n]).await?;
    socket.flush().await?;
    Ok(())
}
