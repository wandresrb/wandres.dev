use practice::{Resultado, dijkstra};

/// Las salidas de la cola como `(distancia, vértice, vigente)`.
fn salidas(r: &Resultado) -> Vec<(u64, usize, bool)> {
    r.salidas.iter().map(|s| (s.distancia, s.vertice, s.vigente)).collect()
}

mod dijkstra {
    use super::*;

    #[test]
    fn mapa_del_tema() {
        let aristas = [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 1), (2, 3, 5), (3, 4, 3)];
        let r = dijkstra(6, &aristas, 0);
        assert_eq!(r.distancias, [Some(0), Some(3), Some(1), Some(4), Some(7), None]);
        assert_eq!(r.padres, [None, Some(2), Some(0), Some(1), Some(3), None]);
        assert_eq!(salidas(&r), [(0, 0, true), (1, 2, true), (3, 1, true), (4, 1, false), (4, 3, true), (6, 3, false), (7, 4, true)]);
    }

    #[test]
    fn un_vertice() {
        let aristas: [(usize, usize, u64); 0] = [];
        let r = dijkstra(1, &aristas, 0);
        assert_eq!(r.distancias, [Some(0)]);
        assert_eq!(salidas(&r), [(0, 0, true)]);
    }

    #[test]
    fn aislado() {
        let aristas = [(1, 2, 5)];
        let r = dijkstra(3, &aristas, 0);
        assert_eq!(r.distancias, [Some(0), None, None]);
        assert_eq!(r.padres, [None, None, None]);
        assert_eq!(salidas(&r), [(0, 0, true)]);
    }

    #[test]
    fn empate_no_cambia_el_padre() {
        let aristas = [(0, 1, 1), (0, 2, 2), (1, 3, 3), (2, 3, 2)];
        let r = dijkstra(4, &aristas, 0);
        assert_eq!(r.distancias, [Some(0), Some(1), Some(2), Some(4)]);
        assert_eq!(r.padres, [None, Some(0), Some(0), Some(1)]);
        assert_eq!(salidas(&r), [(0, 0, true), (1, 1, true), (2, 2, true), (4, 3, true)]);
    }
}
