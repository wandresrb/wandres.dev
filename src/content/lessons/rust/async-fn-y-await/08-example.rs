use tokio::fs;

async fn tamano_total(a: &str, b: &str) -> std::io::Result<usize> {
    let uno = fs::read(a).await?; // cede mientras el disco responde
    let dos = fs::read(b).await?; // solo EMPIEZA cuando el primero termino
    Ok(uno.len() + dos.len())
}
