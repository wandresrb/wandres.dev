use practice::{floyd_warshall, hay_ciclo_negativo};

const NADA: Option<i64> = None;

mod todos_los_pares {
    use super::*;

    #[test]
    fn grafo_del_tema() {
        let aristas = [
            (0, 1, 3), (0, 3, 7), (1, 2, -2), (2, 0, 2), (2, 3, 1), (3, 1, 4),
        ];
        let pasos = floyd_warshall(4, &aristas);
        assert_eq!(pasos[0], [vec![Some(0), Some(3), NADA, Some(7)], vec![NADA, Some(0), Some(-2), NADA], vec![Some(2), Some(5), Some(0), Some(1)], vec![NADA, Some(4), NADA, Some(0)]]);
        assert_eq!(pasos[1], [vec![Some(0), Some(3), Some(1), Some(7)], vec![NADA, Some(0), Some(-2), NADA], vec![Some(2), Some(5), Some(0), Some(1)], vec![NADA, Some(4), Some(2), Some(0)]]);
        assert_eq!(pasos[2], [vec![Some(0), Some(3), Some(1), Some(2)], vec![Some(0), Some(0), Some(-2), Some(-1)], vec![Some(2), Some(5), Some(0), Some(1)], vec![Some(4), Some(4), Some(2), Some(0)]]);
        assert_eq!(pasos[3], [vec![Some(0), Some(3), Some(1), Some(2)], vec![Some(0), Some(0), Some(-2), Some(-1)], vec![Some(2), Some(5), Some(0), Some(1)], vec![Some(4), Some(4), Some(2), Some(0)]]);
        assert_eq!(hay_ciclo_negativo(pasos.last().unwrap()), false);
    }

    #[test]
    fn ciclo_negativo() {
        let aristas = [(0, 1, 1), (1, 2, -3), (2, 1, 1)];
        let pasos = floyd_warshall(3, &aristas);
        assert_eq!(hay_ciclo_negativo(pasos.last().unwrap()), true);
    }

    #[test]
    fn sin_caminos() {
        let aristas: [(usize, usize, i64); 0] = [];
        let pasos = floyd_warshall(2, &aristas);
        assert_eq!(pasos[1], [vec![Some(0), NADA], vec![NADA, Some(0)]]);
        assert_eq!(hay_ciclo_negativo(pasos.last().unwrap()), false);
    }

    #[test]
    fn arista_repetida() {
        let aristas = [(0, 1, 5), (0, 1, 2)];
        let pasos = floyd_warshall(2, &aristas);
        assert_eq!(pasos[1], [vec![Some(0), Some(2)], vec![NADA, Some(0)]]);
    }
}
