// Nucleo conceptual de un bump allocator (bumpalo lo hace robusto y seguro).
fn bump(actual: usize, fin: usize, n: usize, align: usize) -> Option<(usize, usize)> {
    let alineado = (actual + align - 1) & !(align - 1); // redondea hacia arriba
    let nuevo = alineado.checked_add(n)?;
    if nuevo <= fin {
        Some((alineado, nuevo))  // (puntero devuelto, nuevo actual)
    } else {
        None                     // no cabe: pide otro bloque o falla
    }
}
