use practice::{mezclar, merge_sort};

mod merge_sort {
    use super::*;

    #[test]
    fn mezcla_del_tema() {
        assert_eq!(mezclar(&[(2, 0), (5, 1), (6, 2)], &[(1, 3), (3, 4), (4, 5)]), (vec![(1, 3), (2, 0), (3, 4), (4, 5), (5, 1), (6, 2)], 4));
    }

    #[test]
    fn mezcla_con_vacia() {
        assert_eq!(mezclar(&[(1, 0), (2, 1)], &[]), (vec![(1, 0), (2, 1)], 0));
        assert_eq!(mezclar(&[], &[(1, 0)]), (vec![(1, 0)], 0));
    }

    #[test]
    fn ejemplo_resuelto() {
        assert_eq!(merge_sort(&[(38, 0), (27, 1), (43, 2), (3, 3), (9, 4), (82, 5), (10, 6), (5, 7)]).0, [(3, 3), (5, 7), (9, 4), (10, 6), (27, 1), (38, 0), (43, 2), (82, 5)]);
        assert_eq!(merge_sort(&[(38, 0), (27, 1), (43, 2), (3, 3), (9, 4), (82, 5), (10, 6), (5, 7)]).1, 17);
    }

    #[test]
    fn ya_ordenado() {
        assert_eq!(merge_sort(&[(1, 0), (2, 0), (3, 0), (4, 0), (5, 0), (6, 0), (7, 0), (8, 0)]).1, 12);
    }

    #[test]
    fn estabilidad() {
        assert_eq!(merge_sort(&[(2, 0), (1, 1), (2, 2), (1, 3)]).0, [(1, 1), (1, 3), (2, 0), (2, 2)]);
    }

    #[test]
    fn longitud_impar() {
        assert_eq!(merge_sort(&[(6, 0), (2, 1), (5, 2), (1, 3), (4, 4), (3, 5)]).1, 9);
        assert_eq!(merge_sort(&[(5, 0), (1, 1), (4, 2), (2, 3), (3, 4)]).1, 8);
    }

    #[test]
    fn minimos() {
        assert_eq!(merge_sort(&[(7, 0)]).1, 0);
        assert_eq!(merge_sort(&[(7, 0)]).0, [(7, 0)]);
    }
}
