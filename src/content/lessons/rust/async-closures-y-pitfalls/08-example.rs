async fn manejador_bien() {
    tokio::time::sleep(Duration::from_secs(1)).await; // cede el hilo
    let datos = tokio::fs::read("archivo").await.unwrap(); // E/S async
    let h = tokio::task::spawn_blocking(move || hash_lentisimo(&datos)).await.unwrap();
}
