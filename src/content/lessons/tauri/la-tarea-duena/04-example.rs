#[tauri::command]
async fn listar_proyectos(p: tauri::State<'_, Proyectos>) -> Result<Vec<ProyectoResumen>, ErrorPayload> {
    let (tx, rx) = oneshot::channel();
    p.0.send(Msg::Listar { resp: tx }).await.map_err(|_| ErrorPayload::interno())?;
    rx.await.map_err(|_| ErrorPayload::interno())
}
