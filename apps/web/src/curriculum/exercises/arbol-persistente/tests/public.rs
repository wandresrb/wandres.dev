use practice::Versiones;

mod estructura_persistente {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut v = Versiones::default();
        assert_eq!(v.insertar(8), 1);
        assert_eq!(v.insertar(3), 2);
        assert_eq!(v.insertar(10), 3);
        assert_eq!(v.insertar(1), 4);
        assert_eq!(v.creados(), 8);
        assert_eq!(v.orden(2), [3, 8]);
        assert!(!v.contiene(2, 10));
        assert!(v.contiene(4, 10));
    }

    #[test]
    fn repetida_no_crea() {
        let mut v = Versiones::default();
        assert_eq!(v.insertar(5), 1);
        assert_eq!(v.insertar(5), 2);
        assert_eq!(v.creados(), 1);
        assert_eq!(v.orden(2), [5]);
    }

    #[test]
    fn versiones_viejas() {
        let mut v = Versiones::default();
        assert_eq!(v.insertar(5), 1);
        assert_eq!(v.insertar(6), 2);
        assert_eq!(v.orden(1), [5]);
        assert_eq!(v.orden(0), []);
    }

    #[test]
    fn la_version_1_no_cambia() {
        let mut v = Versiones::default();
        assert_eq!(v.insertar(1), 1);
        assert_eq!(v.insertar(2), 2);
        assert_eq!(v.insertar(3), 3);
        assert_eq!(v.orden(1), [1]);
    }
}
