use practice::{par_con_suma, tramos_con_suma};

mod buscar_el_complemento {
    use super::*;

    #[test]
    fn par_simple() {
        assert_eq!(par_con_suma(&[3, 8, 5, 1, 6], 9), Some((1, 3)));
    }

    #[test]
    fn no_consigo_mismo() {
        assert_eq!(par_con_suma(&[5, 3, 7], 10), Some((1, 2)));
        assert_eq!(par_con_suma(&[5, 5], 10), Some((0, 1)));
        assert_eq!(par_con_suma(&[4, 4, 4], 8), Some((0, 1)));
    }

    #[test]
    fn sin_par() {
        assert_eq!(par_con_suma(&[1, 2], 9), None);
        assert_eq!(par_con_suma(&[1], 2), None);
    }

    #[test]
    fn tramos_del_tema() {
        assert_eq!(tramos_con_suma(&[2, 1, 3, -3, 3, 1], 3), 5);
    }

    #[test]
    fn sumas_repetidas() {
        assert_eq!(tramos_con_suma(&[1, -1, 1, -1, 1], 0), 6);
    }

    #[test]
    fn desde_el_inicio() {
        assert_eq!(tramos_con_suma(&[3], 3), 1);
        assert_eq!(tramos_con_suma(&[3, 4, -7, 1, 3, 3], 7), 3);
    }

    #[test]
    fn vacio() {
        assert_eq!(tramos_con_suma(&[], 0), 0);
    }
}
