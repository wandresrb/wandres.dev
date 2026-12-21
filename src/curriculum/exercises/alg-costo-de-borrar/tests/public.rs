use practice::{escrituras_compactando, movimientos_uno_a_uno, quitar};

mod costo_total {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        assert_eq!(quitar(&[0, 5, 0, 7, 0, 0, 2], 0), [5, 7, 2]);
        assert_eq!(movimientos_uno_a_uno(&[0, 5, 0, 7, 0, 0, 2], 0), 13);
        assert_eq!(escrituras_compactando(&[0, 5, 0, 7, 0, 0, 2], 0), 3);
    }

    #[test]
    fn sin_apariciones() {
        assert_eq!(movimientos_uno_a_uno(&[1, 2, 3], 9), 0);
        assert_eq!(escrituras_compactando(&[1, 2, 3], 9), 3);
        assert_eq!(quitar(&[1, 2, 3], 9), [1, 2, 3]);
    }

    #[test]
    fn todos_al_principio() {
        assert_eq!(movimientos_uno_a_uno(&[0, 0, 0, 1], 0), 6);
    }

    #[test]
    fn todo_es_x() {
        assert_eq!(quitar(&[4, 4], 4), vec![]);
        assert_eq!(movimientos_uno_a_uno(&[4, 4], 4), 1);
        assert_eq!(escrituras_compactando(&[4, 4], 4), 0);
    }

    #[test]
    fn vacio() {
        assert_eq!(movimientos_uno_a_uno(&[], 4), 0);
        assert_eq!(escrituras_compactando(&[], 4), 0);
    }
}
