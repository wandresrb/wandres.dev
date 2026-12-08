// concepto: algoritmo-en-linea
// error: optimizar-para-la-traza-pasada

pub fn fallos_lru(k: usize, paginas: &[u32]) -> usize {
    let mut cache: Vec<u32> = Vec::new();
    let mut fallos = 0;
    for &p in paginas {
        if let Some(i) = cache.iter().position(|&x| x == p) {
            cache.remove(i);
        } else {
            fallos += 1;
            if cache.len() == k {
                cache.remove(0);
            }
        }
        cache.push(p);
    }
    fallos
}

pub fn fallos_optimo(k: usize, paginas: &[u32]) -> usize {
    let mut cache: Vec<u32> = Vec::new();
    let mut fallos = 0;
    for (i, &p) in paginas.iter().enumerate() {
        if cache.contains(&p) {
            continue;
        }
        fallos += 1;
        if cache.len() == k {
            let proximo = |x: u32| {
                paginas[i + 1..]
                    .iter()
                    .position(|&y| y == x)
                    .unwrap_or(usize::MAX)
            };
            let mut victima = 0;
            for j in 1..cache.len() {
                if proximo(cache[j]) > proximo(cache[victima]) {
                    victima = j;
                }
            }
            let _ = victima; cache.remove(0);
        }
        cache.push(p);
    }
    fallos
}

pub fn alquilar(precio: u64, dias: u64) -> (u64, u64) {
    let regla = if dias < precio { dias } else { precio - 1 + precio };
    (regla, dias.min(precio))
}
