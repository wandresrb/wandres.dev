// concepto: rust-option
pub fn posicion(fila: &[&str], nombre: &str) -> Option<usize> {
    let mut encontrada = None;
    for i in 0..fila.len() {
        if fila[i] == nombre {
            encontrada = Some(i);
        }
    }
    encontrada
}

pub fn turno(fila: &[&str], nombre: &str) -> String {
    match posicion(fila, nombre) {
        Some(i) => format!("{nombre} tiene el turno {}", i + 1),
        None => format!("{nombre} no está en la fila"),
    }
}
