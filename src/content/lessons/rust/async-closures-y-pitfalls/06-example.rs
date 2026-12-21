async fn manejador_malo() {
    std::thread::sleep(Duration::from_secs(1)); // CONGELA el hilo del runtime
    let datos = std::fs::read("archivo").unwrap(); // E/S sincrona: bloquea igual
    let h = hash_lentisimo(&datos); // bucle de CPU: bloquea igual
}
