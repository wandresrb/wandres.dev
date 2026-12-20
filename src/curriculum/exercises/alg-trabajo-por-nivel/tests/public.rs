use practice::{caso, niveles};

/// El trabajo total del árbol: la suma de todos los niveles.
fn total(a: u64, b: u64, c: u32, n: u64) -> u64 {
    niveles(a, b, c, n).iter().sum()
}

mod recurrencias {
    use super::*;

    #[test]
    fn igual_en_cada_nivel() {
        assert_eq!(niveles(2, 2, 1, 8), [8, 8, 8, 8]);
        assert_eq!(total(2, 2, 1, 8), 32);
        assert_eq!(caso(2, 2, 1), 2);
    }

    #[test]
    fn manda_el_ultimo() {
        assert_eq!(niveles(3, 2, 1, 16), [16, 24, 36, 54, 81]);
        assert_eq!(total(3, 2, 1, 16), 211);
        assert_eq!(caso(3, 2, 1), 1);
    }

    #[test]
    fn manda_la_raiz() {
        assert_eq!(niveles(2, 2, 2, 16), [256, 128, 64, 32, 16]);
        assert_eq!(total(2, 2, 2, 16), 496);
        assert_eq!(caso(2, 2, 2), 3);
    }

    #[test]
    fn una_llamada() {
        assert_eq!(niveles(1, 2, 0, 16), [1, 1, 1, 1, 1]);
        assert_eq!(caso(1, 2, 0), 2);
    }

    #[test]
    fn sin_partir() {
        assert_eq!(niveles(5, 3, 1, 1), [1]);
    }
}
