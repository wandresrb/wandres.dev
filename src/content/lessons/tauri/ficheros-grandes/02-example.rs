#[tauri::command]
async fn procesar_archivo(
    app: AppHandle,
    estado: State<'_, Trabajos>,
    origen: String,          // un identificador de dominio, no una ruta. Nivel 14.4
) -> Result<Resumen, Error> {
    let ruta = estado.resolver(&origen)?;      // la app decide qué fichero es
    let cancelar = estado.nueva_bandera();

    tauri::async_runtime::spawn_blocking(move || {
        let total = std::fs::metadata(&ruta)?.len();
        let mut leidos = 0u64;
        let mut buffer = vec![0u8; 64 * 1024];
        let mut f = File::open(&ruta)?;
        let mut ultimo_aviso = 0u64;

        loop {
            if cancelar.load(Ordering::Relaxed) {
                return Err(Error::Cancelado);
            }
            let n = f.read(&mut buffer)?;
            if n == 0 { break; }
            procesar_trozo(&buffer[..n])?;
            leidos += n as u64;

            // avisar cada 1%, no cada trozo: el puente no es para esto
            if leidos - ultimo_aviso > total / 100 {
                ultimo_aviso = leidos;
                let _ = app.emit("progreso", leidos as f64 / total as f64);
            }
        }
        Ok(resumen())
    })
    .await?
}
