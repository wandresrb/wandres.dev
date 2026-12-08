use practice::{maximos, minimos};

type Aristas = Vec<(usize, usize, i64)>;

/// `Some(d)` es una distancia; `None` es un vértice al que no se llega.
const fn d(x: i64) -> Option<i64> {
    Some(x)
}

mod caminos_en_dag {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        let aristas: Aristas = vec![
            (0, 1, 3), (0, 2, 5), (1, 2, -4), (1, 3, 6),
            (2, 3, 2), (2, 4, 3), (3, 5, 1), (4, 5, 2),
        ];
        assert_eq!(
            minimos(6, &aristas, 0),
            [d(0), d(3), d(-1), d(1), d(2), d(2)]
        );
        assert_eq!(
            maximos(6, &aristas, 0),
            [d(0), d(3), d(5), d(9), d(8), d(10)]
        );
    }

    #[test]
    fn numeros_al_reves() {
        let aristas: Aristas = vec![
            (2, 0, -3), (2, 5, -5), (2, 4, 4), (0, 3, -4),
            (0, 5, 4), (3, 4, 3), (5, 4, 6), (1, 4, -1),
        ];
        assert_eq!(
            minimos(6, &aristas, 2),
            [d(-3), None, d(0), d(-7), d(-4), d(-5)]
        );
    }

    #[test]
    fn ruta_critica() {
        let aristas: Aristas = vec![
            (4, 5, 6), (4, 0, 1), (4, 1, 1), (4, 2, 4), (3, 5, 1),
            (3, 0, 6), (3, 2, 3), (0, 1, 2), (1, 2, 3),
        ];
        assert_eq!(
            maximos(6, &aristas, 3),
            [d(6), d(8), d(11), d(0), None, d(1)]
        );
    }

    #[test]
    fn un_vertice() {
        assert_eq!(minimos(1, &[], 0), [d(0)]);
    }
}
