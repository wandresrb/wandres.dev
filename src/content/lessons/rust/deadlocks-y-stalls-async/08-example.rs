async fn manejar() {
    std::thread::sleep(Duration::from_secs(2)); // congela el hilo trabajador
    // Debia ser: tokio::time::sleep(Duration::from_secs(2)).await;
}
