// escribir a un temporal, sincronizar, y mover encima
let tmp = destino.with_extension("tmp");
{
    let mut f = std::fs::File::create(&tmp)?;
    f.write_all(&datos)?;
    f.sync_all()?;              // que llegue al disco de verdad, no a la caché
}
std::fs::rename(&tmp, destino)?; // el reemplazo es atómico en el mismo volumen
