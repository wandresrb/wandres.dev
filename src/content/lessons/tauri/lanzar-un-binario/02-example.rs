use tauri_plugin_shell::ShellExt;

#[tauri::command]
async fn convertir(app: AppHandle, id: String) -> Result<Informe, Error> {
    let entrada = resolver_ruta(&id)?;             // la app decide el fichero, no el frontend
    let salida = app.shell()
        .command("ffmpeg")
        .args(["-i", entrada.to_str().unwrap(), "-y", "salida.mp4"])
        .output()
        .await?;

    if !salida.status.success() {
        return Err(Error::Herramienta(String::from_utf8_lossy(&salida.stderr).into()));
    }
    Ok(Informe::de(&salida.stdout))
}
