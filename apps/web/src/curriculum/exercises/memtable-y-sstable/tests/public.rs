use practice::Lsm;

mod arbol_lsm {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut l = Lsm::default();
        l.poner(1, 10);
        l.volcar();
        l.poner(1, 20);
        l.borrar(2);
        assert_eq!(l.leer(1), Some(20));
        assert_eq!(l.sitios(9), 2);
        l.compactar();
        assert_eq!(l.sstables(), 1);
        assert_eq!(l.leer(1), Some(20));
    }

    #[test]
    fn lapida_gana() {
        let mut l = Lsm::default();
        l.poner(2, 5);
        l.volcar();
        l.borrar(2);
        assert_eq!(l.leer(2), None);
        l.volcar();
        assert_eq!(l.leer(2), None);
        l.compactar();
        assert_eq!(l.sstables(), 0);
        assert_eq!(l.leer(2), None);
    }

    #[test]
    fn se_vuelca_sola() {
        let mut l = Lsm::default();
        for k in 1..=3 {
            l.poner(k, k);
        }
        assert_eq!(l.sstables(), 0);
        l.poner(4, 4);
        assert_eq!(l.sstables(), 1);
        assert_eq!(l.leer(3), Some(3));
    }

    #[test]
    fn gana_lo_nuevo() {
        let mut l = Lsm::default();
        l.poner(7, 1);
        l.volcar();
        l.poner(7, 2);
        l.volcar();
        assert_eq!(l.leer(7), Some(2));
        assert_eq!(l.sitios(7), 2);
    }
}
