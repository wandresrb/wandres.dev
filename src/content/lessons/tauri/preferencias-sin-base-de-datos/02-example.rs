// agrupar: marcar sucio y volcar cuando se calme
struct Prefs {
    valores: RwLock<Mapa>,
    sucio: AtomicBool,
}

// en cada cambio
prefs.sucio.store(true, Ordering::Relaxed);

// y en una tarea que corre cada segundo
if prefs.sucio.swap(false, Ordering::Relaxed) {
    prefs.guardar_atomico()?;     // nivel 40.2
}
