use practice::Indice;

mod indice_aprendido {
    use super::*;

    #[test]
    fn recta_perfecta() {
        let mut i = Indice::entrenar(vec![10, 20, 30, 40, 50, 60, 70, 80, 90, 100]);
        assert_eq!(i.error(), 0);
        assert_eq!(i.buscar(50), Some(4));
        assert_eq!(i.comparaciones(), 1);
        assert_eq!(i.buscar(55), None);
    }

    #[test]
    fn atipico() {
        let mut i = Indice::entrenar(vec![1, 2, 3, 4, 5, 6, 7, 1000]);
        assert_eq!(i.error(), 6);
        assert_eq!(i.buscar(1), Some(0));
        assert_eq!(i.buscar(7), Some(6));
        assert_eq!(i.buscar(1000), Some(7));
    }
}
