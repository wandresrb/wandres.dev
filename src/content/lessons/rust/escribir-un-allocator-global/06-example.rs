fn estadisticas() -> (usize, usize, usize) {
    (
        VIVOS.load(Ordering::Relaxed),
        PICO.load(Ordering::Relaxed),
        ASIGNACIONES.load(Ordering::Relaxed),
    )
}
