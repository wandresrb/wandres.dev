use practice::{alquilar, fallos_lru, fallos_optimo};

mod algoritmo_en_linea {
    use super::*;

    #[test]
    fn tema_lru() {
        assert_eq!(fallos_lru(3, &[1, 2, 3, 1, 4, 2, 5, 1, 2]), 7);
    }

    #[test]
    fn tema_optimo() {
        assert_eq!(fallos_optimo(3, &[1, 2, 3, 1, 4, 2, 5, 1, 2]), 5);
    }

    #[test]
    fn un_lugar() {
        assert_eq!(fallos_lru(1, &[7, 7, 7]), 1);
        assert_eq!(fallos_optimo(1, &[7, 7, 7]), 1);
    }

    #[test]
    fn acierto_refresca() {
        assert_eq!(fallos_lru(2, &[1, 2, 1, 3, 1]), 3);
    }

    #[test]
    fn vacia() {
        assert_eq!(fallos_lru(2, &[]), 0);
        assert_eq!(fallos_optimo(2, &[]), 0);
    }

    #[test]
    fn lejos_es_mejor() {
        assert_eq!(fallos_optimo(2, &[1, 2, 3, 1, 2, 1, 2]), 4);
        assert_eq!(fallos_optimo(2, &[1, 2, 3, 2, 1, 2, 1]), 4);
    }

    #[test]
    fn adversario() {
        assert_eq!(fallos_lru(3, &[1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4]), 12);
        assert_eq!(fallos_optimo(3, &[1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4]), 6);
    }

    #[test]
    fn alquilar() {
        assert_eq!(practice::alquilar(10, 9), (9, 9));
        assert_eq!(practice::alquilar(10, 10), (19, 10));
        assert_eq!(practice::alquilar(10, 30), (19, 10));
        assert_eq!(practice::alquilar(1, 0), (0, 0));
        assert_eq!(practice::alquilar(1, 3), (1, 1));
    }
}
