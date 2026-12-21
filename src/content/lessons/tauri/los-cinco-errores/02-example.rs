#[tauri::command]
fn cargar_proyecto(id: String) -> Result<Proyecto, ErrorPayload> { ... }

// Y aquí, que es lo que se olvida:
.invoke_handler(tauri::generate_handler![greet, cargar_proyecto])
//                                              ^^^^^^^^^^^^^^^
