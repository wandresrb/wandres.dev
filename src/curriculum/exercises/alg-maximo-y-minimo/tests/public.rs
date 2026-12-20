use practice::{cota, mayor_y_menor};

mod argumento_del_adversario {
    use super::*;

    #[test]
    fn tema() {
        assert_eq!(mayor_y_menor(&[3, 7, 1, 8, 5, 2]), (8, 1, 7));
    }

    #[test]
    fn uno() {
        assert_eq!(mayor_y_menor(&[4]), (4, 4, 0));
    }

    #[test]
    fn impar() {
        assert_eq!(mayor_y_menor(&[2, 9, 4]), (9, 2, 3));
        assert_eq!(mayor_y_menor(&[1, 2, 3, 4, 5]), (5, 1, 6));
    }

    #[test]
    fn iguales() {
        assert_eq!(mayor_y_menor(&[5, 5]), (5, 5, 1));
    }

    #[test]
    fn menor_al_final() {
        assert_eq!(mayor_y_menor(&[4, 6, 9, 3, 8, -2]), (9, -2, 7));
    }

    #[test]
    fn cota() {
        assert_eq!(practice::cota(1), 0);
        assert_eq!(practice::cota(2), 1);
        assert_eq!(practice::cota(3), 3);
        assert_eq!(practice::cota(6), 7);
        assert_eq!(practice::cota(7), 9);
    }
}
