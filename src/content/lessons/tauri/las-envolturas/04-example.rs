// Se escribe sin querer cuando una función auxiliar también toma.
fn recalcular(estado: &Cache) {
    let g = estado.0.lock().unwrap();
    let n = contar(estado);        // ← y contar() vuelve a tomar: bloqueo
}
