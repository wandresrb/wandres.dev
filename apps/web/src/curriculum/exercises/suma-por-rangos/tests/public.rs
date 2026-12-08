use practice::Arbol;

mod segment_tree {
    use super::*;

    #[test]
    fn ejemplo() {
        // La suma del rango [x, y) se pide con `suma(x, y)`.
        let mut a = Arbol::construir(&[5, 3, 7, 1]);
        assert_eq!(a.suma(1, 3), 10);
        a.cambiar(2, 2);
        assert_eq!(a.suma(1, 3), 5);
        assert_eq!(a.suma(0, 4), 11);
    }

    #[test]
    fn tres_celdas() {
        let mut a = Arbol::construir(&[1, 2, 3, 4, 5, 6, 7, 8]);
        assert_eq!(a.suma(1, 6), 20);
        assert_eq!(a.visitas(), 3);
    }

    #[test]
    fn longitud_impar() {
        let mut a = Arbol::construir(&[4, 4, 4]);
        assert_eq!(a.suma(0, 3), 12);
        a.cambiar(2, 1);
        assert_eq!(a.suma(2, 3), 1);
    }
}
