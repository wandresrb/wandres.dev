//! Comprueba el certificado dual de una asignación.

pub enum Veredicto {
    Optimo,
    AsignacionInvalida,
    DualInvalido,
    NoCoincide,
}

/// Comprueba la permutación, luego el dual en cada celda y luego la igualdad de los valores.
pub fn certifica(costo: &[Vec<i64>], asignacion: &[usize], u: &[i64], v: &[i64]) -> Veredicto {
    // Escribe aquí las tres comprobaciones, en ese orden.
    let _ = (costo, asignacion, u, v);
    Veredicto::Optimo
}
