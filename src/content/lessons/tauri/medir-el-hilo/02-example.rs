/// Ejecuta el bloque midiendo, y avisa si se pasa del presupuesto.
pub fn en_principal<F: FnOnce() + Send + 'static>(app: &AppHandle, que: &'static str, f: F) {
    let _ = app.run_on_main_thread(move || {
        let t = std::time::Instant::now();
        f();
        let d = t.elapsed();
        if d > std::time::Duration::from_millis(5) {
            log::warn!("bloque '{que}' ocupó el hilo principal {d:?}");
        }
    });
}
