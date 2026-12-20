use practice::Hll;

mod streaming {
    use super::*;

    #[test]
    fn vacio() {
        let mut h = Hll::default();
        assert_eq!(h.estimar(), 11);
        assert_eq!(h.registros(), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    }

    #[test]
    fn un_valor() {
        let mut h = Hll::default();
        h.ver(1);
        assert_eq!(h.estimar(), 11);
        assert_eq!(h.registros(), [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    }

    #[test]
    fn duplicado() {
        let mut h = Hll::default();
        h.ver(1);
        h.ver(1);
        h.ver(1);
        assert_eq!(h.estimar(), 11);
        assert_eq!(h.registros(), [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    }

    #[test]
    fn varios() {
        let mut h = Hll::default();
        for x in 2..=9 {
            h.ver(x);
        }
        assert_eq!(h.registros(), [0, 2, 1, 0, 0, 3, 0, 1, 1, 0, 0, 2, 0, 1, 0, 4]);
        assert_eq!(h.estimar(), 16);
    }

    #[test]
    fn muchos() {
        let mut h = Hll::default();
        for x in 0..=59 {
            h.ver(x);
        }
        assert_eq!(h.registros(), [3, 4, 3, 4, 2, 3, 2, 3, 4, 3, 4, 2, 4, 2, 3, 4]);
        assert_eq!(h.estimar(), 81);
    }

    #[test]
    fn el_maximo_no_baja() {
        let mut h = Hll::default();
        for x in (0..=273).step_by(7) {
            h.ver(x);
        }
        assert_eq!(h.registros(), [3, 2, 2, 2, 2, 2, 3, 3, 3, 3, 0, 6, 5, 4, 4, 4]);
    }
}
