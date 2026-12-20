pub mod sim;

use sim::{Fallo, Red};

pub async fn en_orden(red: &Red, rutas: &[&str]) -> Vec<Result<usize, Fallo>> {
    let _ = (red, rutas);
    Vec::new()
}

pub async fn todas_a_la_vez(red: &Red, rutas: &[&str]) -> Vec<Result<usize, Fallo>> {
    let _ = (red, rutas);
    Vec::new()
}

pub async fn con_limite(red: &Red, rutas: &[&str], limite: usize) -> Vec<Result<usize, Fallo>> {
    let _ = (red, rutas, limite);
    Vec::new()
}
