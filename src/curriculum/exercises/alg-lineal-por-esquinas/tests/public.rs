use practice::maximo;

mod programacion_lineal {
    use super::*;

    #[test]
    fn tema() {
        assert_eq!(maximo((5, 4), &[(6, 4, 24), (1, 2, 6)]), (21, 1));
    }

    #[test]
    fn otro() {
        assert_eq!(maximo((3, 4), &[(1, 1, 5), (1, 3, 9)]), (17, 1));
    }

    #[test]
    fn fraccion() {
        assert_eq!(maximo((2, 3), &[(2, 2, 7), (1, 3, 6)]), (33, 4));
    }

    #[test]
    fn un_lado() {
        assert_eq!(maximo((1, 0), &[(1, 0, 4), (0, 1, 9)]), (4, 1));
    }

    #[test]
    fn objetivo_cero() {
        assert_eq!(maximo((0, 0), &[(1, 1, 3)]), (0, 1));
    }

    #[test]
    fn negativo() {
        assert_eq!(maximo((1, 1), &[(-1, 1, 2), (1, 1, 6), (1, 0, 3)]), (6, 1));
    }

    #[test]
    fn repetidas() {
        assert_eq!(maximo((2, 1), &[(1, 1, 4), (1, 1, 4), (2, 2, 8)]), (8, 1));
    }

    #[test]
    fn eje_y() {
        assert_eq!(maximo((1, 5), &[(1, 1, 4), (3, 1, 6)]), (20, 1));
    }
}
