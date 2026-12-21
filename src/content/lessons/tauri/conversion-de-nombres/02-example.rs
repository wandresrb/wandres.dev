#[tauri::command]
async fn buscar(termino_de_busqueda: String, filtro: Filtro) { }
//               ^ Tauri lo convierte              ^ y dentro de esto, no

#[derive(Deserialize)]
struct Filtro {
    incluir_archivados: bool,   // llega como incluir_archivados
}
