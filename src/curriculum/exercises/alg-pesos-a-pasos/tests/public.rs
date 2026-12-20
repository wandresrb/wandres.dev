use practice::expandir;
use std::collections::VecDeque;

/// Cuántos vértices y cuántas aristas tiene el grafo sin pesos.
fn tamano(n: usize, aristas: &[(usize, usize, u32)]) -> (usize, usize) {
    let (vertices, nuevas) = expandir(n, aristas);
    (vertices, nuevas.len())
}

/// BFS desde `s` sobre el grafo sin pesos que devuelve `expandir`.
/// Solo se informan los `n` vértices originales; `None` es "no se llega".
fn distancias(s: usize, n: usize, aristas: &[(usize, usize, u32)]) -> Vec<Option<u32>> {
    let (vertices, nuevas) = expandir(n, aristas);
    let mut vecinos = vec![Vec::new(); vertices.max(n)];
    for (a, b) in nuevas {
        vecinos[a].push(b);
    }
    let mut dist = vec![None; vecinos.len()];
    dist[s] = Some(0);
    let mut cola = VecDeque::from([s]);
    while let Some(u) = cola.pop_front() {
        for &x in &vecinos[u] {
            if dist[x].is_none() {
                dist[x] = dist[u].map(|d| d + 1);
                cola.push_back(x);
            }
        }
    }
    dist.truncate(n);
    dist
}

mod reduccion {
    use super::*;

    const TEMA: [(usize, usize, u32); 3] = [(0, 1, 3), (0, 2, 1), (2, 1, 1)];

    #[test]
    fn tamano_del_tema() {
        assert_eq!(tamano(3, &TEMA), (5, 5));
    }

    #[test]
    fn distancias_del_tema() {
        assert_eq!(distancias(0, 3, &TEMA), [Some(0), Some(2), Some(1)]);
    }

    #[test]
    fn una_arista_larga() {
        let aristas = [(0, 1, 4)];
        assert_eq!(tamano(2, &aristas), (5, 4));
        assert_eq!(distancias(0, 2, &aristas), [Some(0), Some(4)]);
    }

    #[test]
    fn no_se_llega() {
        assert_eq!(distancias(0, 3, &[(1, 2, 2)]), [Some(0), None, None]);
    }

    #[test]
    fn pesos_uno() {
        let aristas = [(0, 1, 1), (1, 2, 1)];
        assert_eq!(tamano(3, &aristas), (3, 2));
        assert_eq!(distancias(0, 3, &aristas), [Some(0), Some(1), Some(2)]);
    }

    #[test]
    fn no_comparten_intermedios() {
        let aristas = [(0, 1, 3), (2, 3, 3)];
        assert_eq!(distancias(0, 4, &aristas), [Some(0), Some(3), None, None]);
        assert_eq!(tamano(4, &aristas), (8, 6));
    }
}
