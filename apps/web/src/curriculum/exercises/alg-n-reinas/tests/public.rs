use practice::{reinas, subconjuntos};

mod vuelta_atras {
    use super::*;

    #[test]
    fn reinas_pequenas() {
        assert_eq!(reinas(1), (1, 1));
        assert_eq!(reinas(2), (0, 2));
        assert_eq!(reinas(3), (0, 5));
    }

    #[test]
    fn cuatro_reinas() {
        assert_eq!(reinas(4), (2, 16));
    }

    #[test]
    fn seis_reinas() {
        assert_eq!(reinas(6), (4, 152));
    }

    #[test]
    fn subconjuntos_del_tema() {
        assert_eq!(subconjuntos(&[1, 3, 4, 6], 7), (2, 9));
    }

    #[test]
    fn subconjuntos_con_tres() {
        assert_eq!(subconjuntos(&[2, 3, 5, 7, 8], 10), (3, 13));
    }

    #[test]
    fn no_se_poda_nada() {
        assert_eq!(subconjuntos(&[1, 2, 3], 100), (0, 8));
    }

    #[test]
    fn objetivo_cero() {
        assert_eq!(subconjuntos(&[4, 5], 0), (1, 1));
    }
}
