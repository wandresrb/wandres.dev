//! Dijkstra con cola de prioridad y borrado perezoso.

pub struct Salida {
    pub distancia: u64,
    pub vertice: usize,
    pub vigente: bool,
}

pub struct Resultado {
    pub distancias: Vec<Option<u64>>,
    pub padres: Vec<Option<usize>>,
    pub salidas: Vec<Salida>,
}

pub fn dijkstra(n: usize, aristas: &[(usize, usize, u64)], origen: usize) -> Resultado {
    // Escribe aquí el algoritmo del tema.
    let _ = (aristas, origen);
    Resultado {
        distancias: vec![None; n],
        padres: vec![None; n],
        salidas: Vec::new(),
    }
}
