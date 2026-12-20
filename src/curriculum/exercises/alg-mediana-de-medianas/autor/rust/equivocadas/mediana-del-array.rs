// concepto: seleccion-determinista
// error: mediana-de-medianas-es-la-mediana

pub fn pivote_seguro(a: &[i32]) -> i32 {
    if a.len() > 1 { let mut s = a.to_vec(); s.sort(); return s[(s.len() - 1) / 2]; } let medianas: Vec<i32> = a
        .chunks(5)
        .map(|grupo| {
            let mut g = grupo.to_vec();
            g.sort();
            g[(g.len() - 1) / 2]
        })
        .collect();
    seleccionar_seguro(&medianas, medianas.len().div_ceil(2))
}

pub fn seleccionar_seguro(a: &[i32], k: usize) -> i32 {
    if a.len() <= 5 {
        let mut g = a.to_vec();
        g.sort();
        return g[k - 1];
    }
    let x = pivote_seguro(a);
    let menores: Vec<i32> = a.iter().copied().filter(|&v| v < x).collect();
    let iguales = a.iter().filter(|&&v| v == x).count();
    let mayores: Vec<i32> = a.iter().copied().filter(|&v| v > x).collect();
    if k <= menores.len() {
        seleccionar_seguro(&menores, k)
    } else if k <= menores.len() + iguales {
        x
    } else {
        seleccionar_seguro(&mayores, k - menores.len() - iguales)
    }
}
