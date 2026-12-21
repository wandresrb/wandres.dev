// Esto NO compila.
#[tauri::command]
async fn buscar(termino: &str) -> Vec<Resultado> { … }
