// Aspecto secuencial; por dentro, una maquina de estados que se suspende en cada await
async fn medir(i2c: &mut impl embedded_hal_async::i2c::I2c) -> Result<i16, ()> {
    i2c.write(0x48, &[0x01]).await.map_err(|_| ())?; // arranca la conversion y espera
    Timer::after_millis(10).await;                    // espera sin quemar ciclos
    let mut buf = [0u8; 2];
    i2c.read(0x48, &mut buf).await.map_err(|_| ())?;  // espera el DMA por interrupcion
    Ok(i16::from_be_bytes(buf))
}
