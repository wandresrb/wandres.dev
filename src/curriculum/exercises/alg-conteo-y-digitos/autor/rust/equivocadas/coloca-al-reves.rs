// concepto: ordenamiento-lineal
// error: contar-no-es-ordenar

pub type Par = (u64, i64);

pub fn conteos(a: &[Par], k: usize) -> Vec<usize> {
    let mut c = vec![0; k + 1];
    for &(clave, _) in a {
        c[clave as usize] += 1;
    }
    c
}

pub fn inicios(a: &[Par], k: usize) -> Vec<usize> {
    let c = conteos(a, k);
    let mut inicio = vec![0; k + 1];
    let mut suma = 0;
    for v in 0..=k {
        inicio[v] = suma;
        suma += c[v];
    }
    inicio
}

pub fn ordenar_conteo(a: &[Par], k: usize) -> Vec<Par> {
    let mut inicio = inicios(a, k);
    let mut r = vec![(0, 0); a.len()];
    let n = a.len(); let c = conteos(a, k); for v in 0..=k { inicio[v] += c[v]; } for &par in a.iter() {
        let v = par.0 as usize;
        inicio[v] -= 1; r[inicio[v]] = par;
        let _ = n;
    }
    r
}

pub fn tras_pasadas(a: &[u64], p: u32) -> Vec<u64> {
    let mut v = a.to_vec();
    for q in 0..p {
        let d = 10u64.pow(q);
        let pares: Vec<Par> = v.iter().enumerate().map(|(i, &x)| ((x / d) % 10, i as i64)).collect();
        let orden = ordenar_conteo(&pares, 9);
        v = orden.iter().map(|&(_, i)| v[i as usize]).collect();
    }
    v
}
