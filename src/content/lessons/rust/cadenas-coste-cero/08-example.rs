// Bucle por indice: cada v[i] puede exigir comprobacion de limites
fn por_indice(v: &[i32]) -> i32 {
    let mut s = 0;
    for i in 0..v.len() {
        s += v[i]; // acceso indexado
    }
    s
}

// Iterador: recorre sin indexar, sin comprobaciones de limites
fn por_iterador(v: &[i32]) -> i32 {
    v.iter().sum()
}
