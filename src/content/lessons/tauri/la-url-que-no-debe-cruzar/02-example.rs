// mal: el frontend decide a dónde va la petición
#[tauri::command]
async fn pedir(url: String) -> Result<String, Error> {
    Ok(reqwest::get(&url).await?.text().await?)
}
