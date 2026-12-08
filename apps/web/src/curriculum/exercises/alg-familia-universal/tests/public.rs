use practice::{colisiones, cota, hash};

mod hashing_universal {
    use super::*;

    #[test]
    fn hash() {
        assert_eq!(practice::hash(17, 5, 3, 2, 1), 0);
        assert_eq!(practice::hash(17, 5, 3, 2, 14), 0);
        assert_eq!(practice::hash(17, 5, 7, 5, 8), 0);
    }

    #[test]
    fn mod_p_importa() {
        assert_eq!(practice::hash(11, 7, 5, 9, 8), 5);
    }

    #[test]
    fn tema() {
        assert_eq!(colisiones(17, 5, 3, 8), 42);
        assert_eq!(cota(17, 5), 54);
    }

    #[test]
    fn otra() {
        assert_eq!(colisiones(11, 3, 2, 7), 30);
        assert_eq!(cota(11, 3), 36);
    }

    #[test]
    fn m_igual_a_p() {
        assert_eq!(colisiones(7, 7, 1, 2), 0);
    }
}
