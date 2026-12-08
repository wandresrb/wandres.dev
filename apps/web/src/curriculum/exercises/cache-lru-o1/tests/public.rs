use practice::Cache;

mod cache_lru {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut c = Cache::nueva(2);
        c.poner(1, 10);
        c.poner(2, 20);
        assert_eq!(c.leer(1), Some(10));
        c.poner(3, 30);
        assert_eq!(c.orden(), [3, 1]);
        assert_eq!(c.leer(2), None);
        assert_eq!(c.expulsadas(), 1);
    }

    #[test]
    fn actualizar_refresca() {
        let mut c = Cache::nueva(2);
        c.poner(1, 1);
        c.poner(2, 2);
        c.poner(1, 9);
        c.poner(3, 3);
        assert_eq!(c.orden(), [3, 1]);
        assert_eq!(c.leer(1), Some(9));
    }

    #[test]
    fn capacidad_uno() {
        let mut c = Cache::nueva(1);
        c.poner(1, 1);
        c.poner(2, 2);
        assert_eq!(c.leer(1), None);
        assert_eq!(c.leer(2), Some(2));
        assert_eq!(c.orden(), [2]);
    }
}
