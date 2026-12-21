use practice::{contar, sin_repetidos};

mod contar_con_hash {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        assert_eq!(contar(&[7, 2, 7, 5, 2, 7, 9, 5, 7]), [(7, 4), (2, 2), (5, 2), (9, 1)]);
        assert_eq!(sin_repetidos(&[7, 2, 7, 5, 2, 7, 9, 5, 7]), [7, 2, 5, 9]);
    }

    #[test]
    fn orden_de_llegada() {
        assert_eq!(contar(&[3, 1, 2]), [(3, 1), (1, 1), (2, 1)]);
        assert_eq!(sin_repetidos(&[3, 1, 2]), [3, 1, 2]);
    }

    #[test]
    fn un_valor() {
        assert_eq!(contar(&[4, 4, 4]), [(4, 3)]);
        assert_eq!(sin_repetidos(&[4, 4, 4]), [4]);
    }

    #[test]
    fn vacio() {
        assert_eq!(contar(&[]), vec![]);
        assert_eq!(sin_repetidos(&[]), vec![]);
    }
}
