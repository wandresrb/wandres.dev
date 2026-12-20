//! Floyd-Warshall, con una copia de la matriz tras cada vértice intermedio.

pub type Matriz = Vec<Vec<Option<i64>>>;

pub fn floyd_warshall(n: usize, aristas: &[(usize, usize, i64)]) -> Vec<Matriz> {
    // Escribe aquí la matriz inicial y los tres bucles, con k por fuera.
    let _ = aristas;
    vec![vec![vec![None; n]; n]; n]
}

pub fn hay_ciclo_negativo(d: &Matriz) -> bool {
    // Mira la diagonal.
    let _ = d;
    false
}
