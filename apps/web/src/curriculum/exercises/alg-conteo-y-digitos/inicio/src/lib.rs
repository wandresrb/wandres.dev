//! Conteo estable y ordenamiento por dígitos.

pub type Par = (u64, i64);

/// c[v]: cuántas claves valen v.
pub fn conteos(a: &[Par], k: usize) -> Vec<usize> {
    let _ = a;
    vec![0; k + 1]
}

/// inicio[v]: cuántas claves son menores que v.
pub fn inicios(a: &[Par], k: usize) -> Vec<usize> {
    let _ = a;
    vec![0; k + 1]
}

/// Ordena por clave, estable, con contar, acumular y colocar.
pub fn ordenar_conteo(a: &[Par], k: usize) -> Vec<Par> {
    let _ = k;
    a.to_vec()
}

/// El array tras las primeras p pasadas por cifra, desde las unidades.
pub fn tras_pasadas(a: &[u64], p: u32) -> Vec<u64> {
    let _ = p;
    a.to_vec()
}
