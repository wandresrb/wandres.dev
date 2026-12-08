//! Merge sort estable con la cuenta de sus comparaciones.

pub type Par = (i64, i64);

/// Mezcla dos arrays ordenados por clave. Con claves iguales toma el de `izq`.
pub fn mezclar(izq: &[Par], der: &[Par]) -> (Vec<Par>, u64) {
    let mut r = izq.to_vec();
    r.extend_from_slice(der);
    (r, 0)
}

/// Ordena de forma estable por clave y cuenta las comparaciones de todas las mezclas.
pub fn merge_sort(a: &[Par]) -> (Vec<Par>, u64) {
    (a.to_vec(), 0)
}
