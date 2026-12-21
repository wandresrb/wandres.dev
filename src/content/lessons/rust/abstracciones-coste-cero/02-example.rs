// Indexado: cada v[i] puede requerir comprobar i < v.len() en ejecucion.
fn suma_indexada(v: &[i32]) -> i32 {
    let mut s = 0;
    for i in 0..v.len() {
        s += v[i];        // el optimizador debe *probar* que no se sale
    }
    s
}

// Iterador: el recorrido esta acotado por construccion, sin comprobaciones.
fn suma_iter(v: &[i32]) -> i32 {
    v.iter().sum()        // a menudo mas rapido: sin bounds checks, vectorizable
}
