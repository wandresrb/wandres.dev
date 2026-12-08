use practice::{conteos, inicios, ordenar_conteo, tras_pasadas};

mod ordenamiento_lineal {
    use super::*;

    #[test]
    fn conteos_del_tema() {
        assert_eq!(conteos(&[(3, 0), (1, 1), (2, 2), (1, 3), (0, 4), (3, 5), (1, 6)], 3), [1, 3, 1, 2]);
        assert_eq!(inicios(&[(3, 0), (1, 1), (2, 2), (1, 3), (0, 4), (3, 5), (1, 6)], 3), [0, 1, 4, 5]);
    }

    #[test]
    fn clave_ausente() {
        assert_eq!(conteos(&[(2, 0), (5, 0), (3, 0), (0, 0), (2, 0), (3, 0), (0, 0), (3, 0)], 5), [2, 0, 2, 3, 0, 1]);
        assert_eq!(inicios(&[(2, 0), (5, 0), (3, 0), (0, 0), (2, 0), (3, 0), (0, 0), (3, 0)], 5), [0, 2, 2, 4, 7, 7]);
    }

    #[test]
    fn estable() {
        assert_eq!(ordenar_conteo(&[(2, 10), (1, 11), (2, 12), (1, 13)], 2), [(1, 11), (1, 13), (2, 10), (2, 12)]);
    }

    #[test]
    fn pasadas_del_tema() {
        assert_eq!(tras_pasadas(&[329, 457, 657, 839, 436, 720, 355], 0), [329, 457, 657, 839, 436, 720, 355]);
        assert_eq!(tras_pasadas(&[329, 457, 657, 839, 436, 720, 355], 1), [720, 355, 436, 457, 657, 329, 839]);
        assert_eq!(tras_pasadas(&[329, 457, 657, 839, 436, 720, 355], 2), [720, 329, 436, 839, 355, 457, 657]);
        assert_eq!(tras_pasadas(&[329, 457, 657, 839, 436, 720, 355], 3), [329, 355, 436, 457, 657, 720, 839]);
    }

    #[test]
    fn numeros_cortos() {
        assert_eq!(tras_pasadas(&[170, 45, 75, 90, 802, 24, 2, 66], 3), [2, 24, 45, 66, 75, 90, 170, 802]);
    }
}
