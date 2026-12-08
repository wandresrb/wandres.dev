use practice::Tabla;

mod colisiones {
    use super::*;

    #[test]
    fn guardar_y_reemplazar() {
        let mut t = Tabla::default();
        assert_eq!(t.poner(1, 10), None);
        assert_eq!(t.poner(5, 50), None);
        assert_eq!(t.buscar(1), Some(10));
        assert_eq!(t.buscar(5), Some(50));
        assert_eq!(t.buscar(9), None);
        assert_eq!(t.poner(1, 11), Some(10));
        assert_eq!(t.buscar(1), Some(11));
        assert_eq!(t.cadena(1), [1, 5]);
    }

    #[test]
    fn quitar() {
        let mut t = Tabla::default();
        assert_eq!(t.poner(1, 10), None);
        assert_eq!(t.quitar(1), Some(10));
        assert_eq!(t.quitar(1), None);
        assert_eq!(t.buscar(1), None);
    }
}

mod funcion_hash {
    use super::*;

    #[test]
    fn negativas() {
        let mut t = Tabla::default();
        assert_eq!(t.poner(-3, 7), None);
        assert_eq!(t.buscar(-3), Some(7));
        assert_eq!(t.cadena(1), [-3]);
    }
}

mod factor_de_carga_y_rehash {
    use super::*;

    #[test]
    fn crece_y_recoloca() {
        let mut t = Tabla::default();
        for k in [9, 2, 7] {
            assert_eq!(t.poner(k, 1), None);
        }
        assert_eq!(t.cubetas(), 4);
        assert_eq!(t.poner(12, 1), None);
        assert_eq!(t.cubetas(), 8);
        assert_eq!(t.cadena(1), [9]);
        assert_eq!(t.buscar(7), Some(1));
    }
}
