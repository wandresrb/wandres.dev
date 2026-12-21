// Un comando que no hace nada: lo que mides es el puente y solo el puente.
#[tauri::command]
async fn ping() {}

// Y uno que devuelve una carga del tamaño que le pidas, para el otro término.
#[tauri::command]
async fn carga(n: usize) -> Vec<u32> {
    (0..n as u32).collect()
}
