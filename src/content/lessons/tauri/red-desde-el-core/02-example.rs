// el cliente vive en el estado del core, se crea una vez
pub struct Api {
    cliente: reqwest::Client,
    base: Url,
}

#[tauri::command]
async fn proyectos_recientes(api: State<'_, Api>) -> Result<Vec<Proyecto>, Error> {
    // el testigo lo pone la capa de red, leyéndolo del estado. No viene del frontend
    api.get("/proyectos?recientes=1").await
}
