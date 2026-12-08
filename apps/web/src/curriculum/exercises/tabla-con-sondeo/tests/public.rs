use practice::Tabla;

mod direccionamiento_abierto {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut t = Tabla::default();
        assert_eq!(t.poner(0, 1), None);
        assert_eq!(t.poner(8, 2), None);
        assert_eq!(t.posicion(8), Some(1));
        assert_eq!(t.quitar(0), Some(1));
        assert_eq!(t.buscar(8), Some(2));
        assert_eq!(t.lapidas(), 1);
        assert_eq!(t.poner(16, 3), None);
        assert_eq!(t.posicion(16), Some(0));
        assert_eq!(t.lapidas(), 0);
    }

    #[test]
    fn vuelta() {
        let mut t = Tabla::default();
        assert_eq!(t.poner(7, 1), None);
        assert_eq!(t.poner(15, 2), None);
        assert_eq!(t.posicion(15), Some(0));
        assert_eq!(t.buscar(15), Some(2));
    }

    #[test]
    fn las_lapidas_cuentan() {
        let mut t = Tabla::default();
        for k in 1..=4 {
            assert_eq!(t.poner(k, k), None);
        }
        assert_eq!(t.quitar(1), Some(1));
        assert_eq!(t.quitar(2), Some(2));
        assert_eq!(t.poner(5, 5), None);
        assert_eq!(t.celdas(), 8);
        assert_eq!(t.poner(6, 6), None);
        assert_eq!(t.celdas(), 16);
        assert_eq!(t.lapidas(), 0);
    }
}
