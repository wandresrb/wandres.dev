//! Ordenamiento externo simulado.

pub struct Resultado {
    pub corridas: usize,
    pub pasadas: usize,
    pub transferencias: usize,
    pub ordenado: Vec<i64>,
}

pub fn ordenar_externo(valores: &[i64], m: usize, b: usize) -> Resultado {
    // Escribe aquí las corridas, las pasadas y las cuentas.
    let _ = (m, b);
    let mut ordenado = valores.to_vec();
    ordenado.sort();
    Resultado { corridas: 1, pasadas: 0, transferencias: 0, ordenado }
}
