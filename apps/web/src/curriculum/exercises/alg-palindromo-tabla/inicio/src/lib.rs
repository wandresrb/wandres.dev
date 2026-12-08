//! La subsecuencia palíndroma más larga, con una tabla.

/// t[i][j]: la respuesta para el trozo de i a j; las celdas con i > j valen 0.
pub fn tabla(s: &[u8]) -> Vec<Vec<usize>> {
    let n = s.len();
    let t = vec![vec![0; n]; n];
    // Escribe aquí los dos bucles, en el orden de las dependencias.
    t
}
