async fn precio(sku: &str) -> Result<u32, Error> { Ok(0) }
async fn stock(sku: &str) -> Result<u32, Error> { Ok(0) }

async fn ficha(sku: &str) -> Result<(u32, u32), Error> {
    // Avanza ambos. Si UNO devuelve Err, try_join! retorna ese Err
    // de inmediato y deja de conducir el otro (que se dropea, se cancela).
    let (p, s) = tokio::try_join!(precio(sku), stock(sku))?;
    Ok((p, s))
}
