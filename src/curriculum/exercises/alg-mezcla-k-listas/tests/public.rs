use practice::Mezcla;

mod mezcla_de_k_listas {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        let mut m = Mezcla::nueva(vec![vec![1, 4, 9], vec![2, 3], vec![], vec![5, 6, 7, 8]]);
        assert_eq!(m.cabezas(), [1, 2, 5]);
        assert_eq!(m.paso(), Some(1));
        assert_eq!(m.cabezas(), [2, 4, 5]);
        assert_eq!(m.paso(), Some(2));
        assert_eq!(m.paso(), Some(3));
        assert_eq!(m.cabezas(), [4, 5]);
        assert_eq!(m.paso(), Some(4));
        assert_eq!(m.paso(), Some(5));
        assert_eq!(m.paso(), Some(6));
        assert_eq!(m.paso(), Some(7));
        assert_eq!(m.paso(), Some(8));
        assert_eq!(m.paso(), Some(9));
        assert_eq!(m.paso(), None);
        assert_eq!(m.cabezas(), vec![]);
    }

    #[test]
    fn iguales() {
        let mut m = Mezcla::nueva(vec![vec![2, 2], vec![2]]);
        assert_eq!(m.cabezas(), [2, 2]);
        assert_eq!(m.paso(), Some(2));
        assert_eq!(m.cabezas(), [2, 2]);
    }

    #[test]
    fn todas_vacias() {
        let mut m = Mezcla::nueva(vec![vec![]]);
        assert_eq!(m.paso(), None);
    }
}
