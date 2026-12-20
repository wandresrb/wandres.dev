use practice::{costo, inversiones, tras_vueltas};

mod ordenamiento_por_insercion {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        assert_eq!(costo(&[5, 2, 4, 6, 1, 3]), (9, 12, 13));
        assert_eq!(inversiones(&[5, 2, 4, 6, 1, 3]), 9);
    }

    #[test]
    fn casi_ordenado() {
        assert_eq!(costo(&[1, 2, 4, 3, 5, 7, 6, 8]), (2, 9, 4));
        assert_eq!(inversiones(&[1, 2, 4, 3, 5, 7, 6, 8]), 2);
    }

    #[test]
    fn al_reves() {
        assert_eq!(costo(&[8, 7, 6, 5]), (6, 6, 9));
    }

    #[test]
    fn ya_ordenado() {
        assert_eq!(costo(&[1, 2, 3, 4]), (0, 3, 0));
        assert_eq!(costo(&[7]), (0, 0, 0));
    }

    #[test]
    fn iguales() {
        assert_eq!(costo(&[2, 2, 2]), (0, 2, 0));
        assert_eq!(inversiones(&[2, 2, 2]), 0);
    }

    #[test]
    fn estados_por_vuelta() {
        assert_eq!(tras_vueltas(&[5, 2, 4, 6, 1, 3], 0), [5, 2, 4, 6, 1, 3]);
        assert_eq!(tras_vueltas(&[5, 2, 4, 6, 1, 3], 2), [2, 4, 5, 6, 1, 3]);
        assert_eq!(tras_vueltas(&[5, 2, 4, 6, 1, 3], 4), [1, 2, 4, 5, 6, 3]);
        assert_eq!(tras_vueltas(&[5, 2, 4, 6, 1, 3], 99), [1, 2, 3, 4, 5, 6]);
    }
}
