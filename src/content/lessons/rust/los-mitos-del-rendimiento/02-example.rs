// El indice fuerza a comprobar la cota si el optimizador no la demuestra.
fn maximo_indexado(v: &[i32]) -> i32 {
    let mut m = i32::MIN;
    for i in 0..v.len() { if v[i] > m { m = v[i]; } }
    m
}

// El iterador prueba la cota por construccion: sin comprobaciones, vectorizable.
fn maximo_iter(v: &[i32]) -> i32 {
    v.iter().copied().max().unwrap_or(i32::MIN)
}
