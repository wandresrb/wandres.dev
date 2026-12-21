#[tauri::command]
async fn marcar_resuelto(
    app: tauri::AppHandle,
    window: tauri::WebviewWindow,
    id: ProblemaId,
) -> Result<ProblemaResumen, ErrorPayload> {
    let p = logica::marcar(id).await?;
    let resumen = ProblemaResumen::de(p);

    // a todas menos a la que llamó: esa recibe el valor de retorno
    for (etiqueta, w) in app.webview_windows() {
        if etiqueta != window.label() {
            let _ = w.emit("problema-cambiado", &resumen);
        }
    }
    Ok(resumen)
}
