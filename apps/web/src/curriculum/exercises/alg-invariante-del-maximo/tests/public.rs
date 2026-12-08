use practice::{cumple_invariante, mayor};

mod invariante_de_bucle {
    use super::*;

    #[test]
    fn mayor_en_medio() {
        assert_eq!(mayor(&[3, 8, 5, 9, 2]), 9);
    }

    #[test]
    fn todos_negativos() {
        assert_eq!(mayor(&[-4, -7]), -4);
        assert_eq!(mayor(&[-1]), -1);
    }

    #[test]
    fn estados_validos() {
        assert_eq!(cumple_invariante(&[3, 8, 5, 9, 2], 1, 3), true);
        assert_eq!(cumple_invariante(&[3, 8, 5, 9, 2], 3, 8), true);
        assert_eq!(cumple_invariante(&[3, 8, 5, 9, 2], 5, 9), true);
    }

    #[test]
    fn m_fuera_del_trozo() {
        assert_eq!(cumple_invariante(&[3, 8, 5, 9, 2], 3, 9), false);
    }

    #[test]
    fn m_no_es_el_mayor() {
        assert_eq!(cumple_invariante(&[3, 8, 5, 9, 2], 3, 5), false);
    }

    #[test]
    fn i_fuera_de_rango() {
        assert_eq!(cumple_invariante(&[3, 8, 5, 9, 2], 0, 3), false);
        assert_eq!(cumple_invariante(&[3, 8, 5, 9, 2], 6, 9), false);
    }

    #[test]
    fn m_mayor_que_todo() {
        assert_eq!(cumple_invariante(&[3, 8, 5], 2, 100), false);
    }
}
