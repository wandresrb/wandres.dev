//! Simulador de caché y regla de alquilar o comprar.

/// Fallos de LRU con una caché de `k` páginas que empieza vacía.
pub fn fallos_lru(k: usize, paginas: &[u32]) -> usize {
    // Escribe aquí la simulación.
    let _ = k;
    paginas.len()
}

/// Fallos del algoritmo de Bélády.
pub fn fallos_optimo(k: usize, paginas: &[u32]) -> usize {
    // Escribe aquí: desaloja la página de próximo uso más lejano.
    let _ = k;
    paginas.len()
}

/// Lo que paga la regla y lo que paga el óptimo si se esquía `dias` días.
pub fn alquilar(precio: u64, dias: u64) -> (u64, u64) {
    // Escribe aquí la regla: alquila precio − 1 días y compra el día precio.
    (dias, dias.min(precio))
}
