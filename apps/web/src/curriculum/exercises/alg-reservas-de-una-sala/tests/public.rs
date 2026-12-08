use practice::max_reservas;

mod eleccion_voraz {
    use super::*;

    #[test]
    fn mezcla() {
        assert_eq!(max_reservas(&[(1, 4), (3, 5), (0, 6), (5, 7), (8, 11)]), 3);
    }

    #[test]
    fn vacia() {
        assert_eq!(max_reservas(&[]), 0);
    }

    #[test]
    fn tumba_empezar_antes() {
        assert_eq!(max_reservas(&[(0, 10), (1, 2), (3, 4)]), 2);
    }

    #[test]
    fn tumba_el_mas_corto() {
        assert_eq!(max_reservas(&[(0, 4), (3, 5), (4, 8)]), 2);
    }

    #[test]
    fn se_tocan() {
        assert_eq!(max_reservas(&[(1, 4), (4, 6)]), 2);
    }

    #[test]
    fn repetidos() {
        assert_eq!(max_reservas(&[(2, 3), (2, 3)]), 1);
    }

    #[test]
    fn once_pedidos() {
        let pedidos = [
            (1, 4), (3, 5), (0, 6), (5, 7), (3, 9), (5, 9),
            (6, 10), (8, 11), (8, 12), (2, 14), (12, 16),
        ];
        assert_eq!(max_reservas(&pedidos), 4);
    }
}
