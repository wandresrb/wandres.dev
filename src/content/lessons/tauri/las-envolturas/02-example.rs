let t = std::time::Instant::now();
let g = estado.0.lock().unwrap();
let espera = t.elapsed();
if espera > std::time::Duration::from_millis(5) {
    log::warn!("esperé {espera:?} por el cerrojo de Cache");
}
