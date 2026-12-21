// Validacion en ejecucion: el estado ilegal existe y hay que vigilarlo
fn primero(v: &Vec<i32>) -> i32 {
    assert!(!v.is_empty());   // si lo olvidas, panico en ejecucion
    v[0]
}
