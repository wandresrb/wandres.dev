use practice::seleccionar;

mod seleccion_del_k_esimo {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        assert_eq!(seleccionar(&mut [3, 7, 2, 9, 5, 1, 8], 5), (7, vec![5, 0, 2, 4]));
    }

    #[test]
    fn pivotes_en_el_extremo() {
        assert_eq!(seleccionar(&mut [9, 8, 7, 6, 5, 4, 3, 2, 1], 2), (2, vec![0, 8, 1]));
    }

    #[test]
    fn primer_pivote() {
        assert_eq!(seleccionar(&mut [1, 2, 3, 4, 5, 6, 7, 8], 8), (8, vec![7]));
    }

    #[test]
    fn un_valor() {
        assert_eq!(seleccionar(&mut [4], 1), (4, vec![0]));
    }

    #[test]
    fn iguales() {
        assert_eq!(seleccionar(&mut [5, 5, 5], 2), (5, vec![0, 1]));
    }

    #[test]
    fn once_valores() {
        assert_eq!(seleccionar(&mut [5, 9, 2, 7, 1, 8, 3, 6, 4, 0, 11], 8), (7, vec![10, 0, 5, 8, 6, 7]));
    }
}
