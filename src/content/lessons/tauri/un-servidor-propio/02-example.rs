// listo: sondear hasta que responda, con límite
async fn esperar_listo(url: &str, limite: Duration) -> Result<(), Error> {
    let hasta = Instant::now() + limite;
    loop {
        if salud(url).await.is_ok() { return Ok(()); }
        if Instant::now() > hasta { return Err(Error::NoArranco); }
        sleep(Duration::from_millis(100)).await;
    }
}
