// concepto: ordenar-para-buscar
// error: bucle-siempre-lineal

pub fn costo_ordenar(n: u64) -> u64 {
    let mut c = 0;
    while (1u64 << c) < n {
        c += 1;
    }
    n * c + 1 - (1u64 << c)
}

pub fn costo_binaria(n: u64) -> u64 {
    let mut f = 0;
    while (1u64 << (f + 1)) <= n {
        f += 1;
    }
    f + 1
}

pub fn equilibrio(n: u64) -> Option<u64> {
    let b = n;
    if n <= b {
        return None;
    }
    Some(costo_ordenar(n) / (n - b) + 1)
}
