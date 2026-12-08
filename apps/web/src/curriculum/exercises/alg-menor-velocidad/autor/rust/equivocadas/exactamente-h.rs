// concepto: busqueda-binaria
// error: predicado-no-monotono-sirve

pub fn horas(pilas: &[u64], k: u64) -> u64 {
    pilas.iter().map(|p| p.div_ceil(k)).sum()
}

pub fn menor_velocidad(pilas: &[u64], h: u64) -> (u64, Vec<u64>) {
    let mut lo = 1;
    let mut hi = *pilas.iter().max().unwrap();
    let mut consultas = Vec::new();
    while lo < hi {
        let mid = lo + (hi - lo) / 2;
        consultas.push(mid);
        if horas(pilas, mid) == h {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    (lo, consultas)
}
