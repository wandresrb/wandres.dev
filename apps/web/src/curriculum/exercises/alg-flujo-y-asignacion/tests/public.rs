use practice::{asignacion_maxima, flujo_maximo, lado_del_origen};

mod flujo_maximo {
    use super::*;

    #[test]
    fn red_del_tema() {
        let aristas = [(0, 1, 3), (0, 2, 2), (1, 2, 3), (1, 3, 2), (2, 3, 2)];
        assert_eq!(flujo_maximo(4, 0, 3, &aristas), 4);
    }

    #[test]
    fn corte_del_tema() {
        let aristas = [(0, 1, 3), (0, 2, 2), (1, 2, 3), (1, 3, 2), (2, 3, 2)];
        assert_eq!(lado_del_origen(4, 0, 3, &aristas), [0, 1, 2]);
    }

    #[test]
    fn sin_camino() {
        let aristas = [(0, 1, 5)];
        assert_eq!(flujo_maximo(3, 0, 2, &aristas), 0);
        assert_eq!(lado_del_origen(3, 0, 2, &aristas), [0, 1]);
    }

    #[test]
    fn dos_por_un_turno() {
        assert_eq!(asignacion_maxima(2, 1, &[(0, 0), (1, 0)]), 1);
    }

    #[test]
    fn reasignar_a_una_persona() {
        assert_eq!(asignacion_maxima(2, 2, &[(0, 0), (0, 1), (1, 0)]), 2);
    }

    #[test]
    fn ana_beto_cami() {
        assert_eq!(asignacion_maxima(3, 3, &[(0, 0), (0, 1), (1, 0), (2, 1), (2, 2)]), 3);
    }

    #[test]
    fn sin_pares() {
        assert_eq!(asignacion_maxima(2, 2, &[]), 0);
    }

    #[test]
    fn el_corte_pasa_por_un_retroceso() {
        let aristas = [
            (0, 3, 2), (3, 4, 3), (0, 1, 1), (1, 3, 1), (0, 2, 1), (2, 3, 1),
        ];
        assert_eq!(lado_del_origen(5, 0, 4, &aristas), [0, 1, 2, 3]);
    }

    #[test]
    fn azar_0() {
        let aristas = [
            (0, 1, 2), (0, 2, 0), (0, 3, 8), (0, 4, 9), (0, 5, 8), (1, 0, 1),
            (1, 2, 1), (1, 3, 8), (1, 4, 9), (1, 5, 3), (2, 3, 9), (2, 4, 3),
            (2, 5, 2), (3, 0, 2), (4, 0, 9), (4, 2, 8),
        ];
        assert_eq!(flujo_maximo(6, 0, 5, &aristas), 12);
        assert_eq!(lado_del_origen(6, 0, 5, &aristas), [0, 2, 3, 4]);
    }

    #[test]
    fn azar_1() {
        let aristas = [
            (0, 2, 3), (0, 5, 9), (1, 0, 7), (1, 4, 1), (1, 5, 6), (2, 0, 5),
            (2, 1, 7), (2, 3, 1), (3, 1, 5), (4, 5, 4), (5, 3, 6),
        ];
        assert_eq!(flujo_maximo(6, 0, 5, &aristas), 12);
        assert_eq!(lado_del_origen(6, 0, 5, &aristas), [0]);
    }

    #[test]
    fn azar_2() {
        let aristas = [
            (0, 1, 7), (0, 2, 9), (0, 3, 0), (0, 4, 4), (0, 5, 3), (1, 0, 7),
            (1, 2, 7), (1, 3, 4), (2, 1, 6), (2, 5, 3), (3, 0, 2), (3, 1, 3),
            (3, 2, 9), (3, 4, 4), (3, 5, 6), (4, 2, 2), (5, 2, 8), (5, 3, 6),
            (5, 4, 7),
        ];
        assert_eq!(flujo_maximo(6, 0, 5, &aristas), 10);
        assert_eq!(lado_del_origen(6, 0, 5, &aristas), [0, 1, 2, 4]);
    }

    #[test]
    fn azar_3() {
        let aristas = [
            (0, 2, 1), (0, 4, 1), (0, 5, 0), (1, 0, 9), (1, 2, 1), (1, 5, 3),
            (2, 1, 4), (3, 0, 7), (3, 5, 1), (5, 0, 8), (5, 1, 8), (5, 4, 1),
        ];
        assert_eq!(flujo_maximo(6, 0, 5, &aristas), 1);
        assert_eq!(lado_del_origen(6, 0, 5, &aristas), [0, 4]);
    }

    #[test]
    fn azar_4() {
        let aristas = [
            (0, 2, 5), (0, 4, 3), (1, 2, 3), (2, 0, 3), (2, 4, 8), (3, 5, 9),
            (4, 1, 5), (4, 3, 3), (4, 5, 7), (5, 0, 3), (5, 4, 5),
        ];
        assert_eq!(flujo_maximo(6, 0, 5, &aristas), 8);
        assert_eq!(lado_del_origen(6, 0, 5, &aristas), [0]);
    }

    #[test]
    fn azar_5() {
        let aristas = [
            (0, 2, 1), (1, 2, 5), (1, 3, 6), (2, 0, 2), (2, 1, 2), (2, 3, 9),
            (3, 0, 9), (3, 4, 8), (4, 0, 1), (4, 3, 3), (5, 0, 4), (5, 1, 8),
            (5, 2, 9), (5, 3, 8), (5, 4, 2),
        ];
        assert_eq!(flujo_maximo(6, 0, 5, &aristas), 0);
        assert_eq!(lado_del_origen(6, 0, 5, &aristas), [0, 1, 2, 3, 4]);
    }

    #[test]
    fn pares_0() {
        assert_eq!(asignacion_maxima(5, 5, &[(0, 1), (0, 2), (0, 3), (1, 4), (3, 4), (4, 1), (4, 3), (4, 4)]), 3);
    }

    #[test]
    fn pares_1() {
        assert_eq!(asignacion_maxima(5, 5, &[(0, 1), (0, 2), (0, 4), (1, 1), (1, 2), (3, 4), (4, 3), (4, 4)]), 4);
    }

    #[test]
    fn pares_2() {
        assert_eq!(asignacion_maxima(5, 5, &[(0, 0), (0, 3), (2, 3), (2, 4), (4, 0), (4, 1), (4, 3), (4, 4)]), 3);
    }

    #[test]
    fn pares_3() {
        assert_eq!(asignacion_maxima(5, 5, &[(0, 1), (0, 3), (1, 3), (1, 4), (2, 4), (3, 0), (3, 2), (3, 4)]), 4);
    }

    #[test]
    fn pares_4() {
        assert_eq!(asignacion_maxima(5, 5, &[(0, 1), (0, 3), (1, 1), (1, 2), (2, 1), (3, 1), (3, 4)]), 4);
    }
}
