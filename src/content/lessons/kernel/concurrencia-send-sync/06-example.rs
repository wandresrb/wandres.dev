#[pin_data]
struct Recurso {
    #[pin]
    datos: Mutex<KVec<u32>>,
}

fn usar(r: &Recurso) -> Result {
    // r.datos.push(7, GFP_KERNEL)?;   // NO compila: el KVec esta DENTRO del Mutex
    let mut g = r.datos.lock();         // unica via de acceso: tomar el lock
    g.push(7, GFP_KERNEL)?;             // g deref al KVec ya protegido
    Ok(())
}
