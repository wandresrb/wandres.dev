use practice::formas;

mod programacion_dinamica {
    use super::*;

    #[test]
    fn sin_peldanos() {
        assert_eq!(formas(0, &[1, 2]), (1, 0));
    }

    #[test]
    fn dos_pasos() {
        assert_eq!(formas(4, &[1, 2]), (1, 5));
        assert_eq!(formas(5, &[1, 2]), (1, 6));
    }

    #[test]
    fn tres_pasos() {
        assert_eq!(formas(5, &[1, 2, 3]), (4, 8));
        assert_eq!(formas(6, &[1, 2, 3]), (8, 11));
    }

    #[test]
    fn sin_solucion() {
        assert_eq!(formas(3, &[2]), (0, 2));
    }
}
