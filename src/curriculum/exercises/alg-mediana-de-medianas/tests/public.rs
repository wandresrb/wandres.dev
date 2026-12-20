use practice::{pivote_seguro, seleccionar_seguro};

mod seleccion_determinista {
    use super::*;

    #[test]
    fn veinte_valores() {
        let a = [12, 3, 25, 7, 18, 30, 1, 22, 9, 15, 27, 5, 20, 11, 28, 2, 16, 24, 8, 13];
        assert_eq!(pivote_seguro(&a), 13);
        assert_eq!(seleccionar_seguro(&a, 10), 13);
    }

    #[test]
    fn un_grupo() {
        let a = [4, 1, 3];
        assert_eq!(pivote_seguro(&a), 3);
    }

    #[test]
    fn dos_grupos() {
        let a = [5, 1, 2, 4, 3, 9, 7];
        assert_eq!(pivote_seguro(&a), 3);
    }

    #[test]
    fn repetidos() {
        let a = [5, 5, 5, 5, 5, 5, 5];
        assert_eq!(seleccionar_seguro(&a, 1), 5);
        assert_eq!(seleccionar_seguro(&a, 7), 5);
        let a = [3, 3, 3, 3, 8, 8, 8, 8];
        assert_eq!(seleccionar_seguro(&a, 7), 8);
    }

    #[test]
    fn extremos() {
        let a = [8, 7, 6, 5, 4, 3, 2, 1];
        assert_eq!(seleccionar_seguro(&a, 1), 1);
        assert_eq!(seleccionar_seguro(&a, 8), 8);
    }
}
