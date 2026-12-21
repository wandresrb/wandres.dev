// Recuperable: el llamador se las verá con el Err.
fn leer_puerto(s: &str) -> Result<u16, std::num::ParseIntError> {
    s.trim().parse()
}

// Irrecuperable: si esto pasa, el programa está roto; no hay plan B.
fn tercero(v: &[i32]) -> i32 {
    assert!(v.len() >= 3, "se esperaban al menos 3 elementos");
    v[2]   // indexar fuera de rango también sería un panic
}
