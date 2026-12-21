// proyectos/comandos.rs — solo frontera: validar, delegar, traducir el error
use crate::error::ErrorPayload;
use super::{logica, modelo::{Proyecto, ProyectoId}};

#[tauri::command]
pub async fn cargar_proyecto(app: tauri::AppHandle, id: ProyectoId) -> Result<Proyecto, ErrorPayload> {
    Ok(logica::cargar(&app.path().app_data_dir()?, id).await?)
}

#[tauri::command]
pub async fn guardar_proyecto(
    app: tauri::AppHandle,
    id: ProyectoId,
    contenido: String,
) -> Result<(), ErrorPayload> {
    Ok(logica::guardar(&app.path().app_data_dir()?, id, &contenido).await?)
}

#[tauri::command]
pub async fn listar_proyectos(app: tauri::AppHandle) -> Result<Vec<Proyecto>, ErrorPayload> {
    Ok(logica::listar(&app.path().app_data_dir()?).await?)
}
