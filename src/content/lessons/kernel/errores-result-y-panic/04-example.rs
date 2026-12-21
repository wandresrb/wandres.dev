fn preparar(tam: usize) -> Result<KVec<u8>> {
    let tam = validar(tam)?;                     // si Err, retorna aqui con ese error
    let mut buf = KVec::with_capacity(tam, GFP_KERNEL)?;   // ENOMEM se propaga solo
    buf.resize(tam, 0, GFP_KERNEL)?;
    Ok(buf)
}
