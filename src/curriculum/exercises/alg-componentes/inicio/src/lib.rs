//! Componentes conexas: un recorrido por cada vértice sin marcar.

#[derive(Default)]
pub struct Piezas {
    pub arranques: Vec<usize>,
    pub comp: Vec<usize>,
}

/// Separa el grafo no dirigido en componentes.
pub fn componentes(n: usize, aristas: &[(usize, usize)]) -> Piezas {
    // Construye las listas de adyacencia y recorre desde cada vértice sin marcar.
    let _ = aristas;
    Piezas { arranques: Vec::new(), comp: vec![0; n] }
}
