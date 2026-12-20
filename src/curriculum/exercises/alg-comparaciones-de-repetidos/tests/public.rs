use practice::{mejor_caso, peor_caso, repetidos};

mod caso_y_cota {
    use super::*;

    #[test]
    fn par_al_principio() {
        assert_eq!(repetidos(&[4, 4, 1, 9, 2]), (true, 1));
    }

    #[test]
    fn sin_repetidos() {
        assert_eq!(repetidos(&[4, 8, 1, 9, 2]), (false, 10));
    }

    #[test]
    fn par_al_final() {
        assert_eq!(repetidos(&[1, 2, 3, 3]), (true, 6));
    }

    #[test]
    fn formulas() {
        assert_eq!(mejor_caso(5), 1);
        assert_eq!(peor_caso(5), 10);
        assert_eq!(peor_caso(1000), 499500);
    }

    #[test]
    fn tamanos_minimos() {
        assert_eq!(mejor_caso(1), 0);
        assert_eq!(peor_caso(1), 0);
        assert_eq!(mejor_caso(0), 0);
        assert_eq!(peor_caso(0), 0);
        assert_eq!(mejor_caso(2), 1);
        assert_eq!(peor_caso(2), 1);
    }
}
