use practice::bellman_ford;

const NADA: Option<i64> = None;

mod bellman_ford {
    use super::*;

    #[test]
    fn grafo_del_tema() {
        let aristas = [(0, 1, 6), (0, 2, 7), (1, 3, 5), (2, 1, -3), (2, 3, 8), (3, 4, -2), (1, 4, 9)];
        let (pasadas, ciclo) = bellman_ford(5, &aristas, 0);
        assert_eq!(pasadas, [vec![Some(0), Some(4), Some(7), Some(11), Some(9)], vec![Some(0), Some(4), Some(7), Some(9), Some(7)], vec![Some(0), Some(4), Some(7), Some(9), Some(7)], vec![Some(0), Some(4), Some(7), Some(9), Some(7)]]);
        assert_eq!(ciclo, false);
    }

    #[test]
    fn ciclo_negativo() {
        let aristas = [(0, 1, 5), (1, 2, 2), (2, 3, -4), (3, 1, 1)];
        let (pasadas, ciclo) = bellman_ford(4, &aristas, 0);
        assert_eq!(pasadas, [vec![Some(0), Some(4), Some(7), Some(3)], vec![Some(0), Some(3), Some(6), Some(2)], vec![Some(0), Some(2), Some(5), Some(1)]]);
        assert_eq!(ciclo, true);
    }

    #[test]
    fn ciclo_que_no_se_alcanza() {
        let aristas = [(1, 2, -1), (2, 1, -1)];
        let (pasadas, ciclo) = bellman_ford(3, &aristas, 0);
        assert_eq!(pasadas, [vec![Some(0), NADA, NADA], vec![Some(0), NADA, NADA]]);
        assert_eq!(ciclo, false);
    }

    #[test]
    fn orden_al_reves() {
        let aristas = [(2, 3, 1), (1, 2, -2), (0, 1, 3)];
        let (pasadas, ciclo) = bellman_ford(4, &aristas, 0);
        assert_eq!(pasadas, [vec![Some(0), Some(3), NADA, NADA], vec![Some(0), Some(3), Some(1), NADA], vec![Some(0), Some(3), Some(1), Some(2)]]);
        assert_eq!(ciclo, false);
    }
}
