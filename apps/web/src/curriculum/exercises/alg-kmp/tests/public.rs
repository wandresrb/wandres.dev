use practice::{bordes, buscar};

mod busqueda_en_cadenas {
    use super::*;

    #[test]
    fn tabla_del_tema() {
        assert_eq!(bordes("ababaca"), vec![0, 0, 1, 2, 3, 0, 1]);
        assert_eq!(bordes("abcabd"), vec![0, 0, 0, 1, 2, 0]);
    }

    #[test]
    fn repetida_no_es_borde() {
        assert_eq!(bordes("abcb"), vec![0, 0, 0, 0]);
    }

    #[test]
    fn tabla_con_caida() {
        assert_eq!(bordes("abacabab"), vec![0, 0, 1, 0, 1, 2, 3, 2]);
        assert_eq!(bordes("aabaaab"), vec![0, 1, 0, 1, 2, 2, 3]);
    }

    #[test]
    fn tabla_de_iguales() {
        assert_eq!(bordes("aaaa"), vec![0, 1, 2, 3]);
        assert_eq!(bordes("a"), vec![0]);
    }

    #[test]
    fn busqueda_del_tema() {
        assert_eq!(buscar("abcababcabd", "abcabd"), vec![5]);
    }

    #[test]
    fn pierde_si_reinicia() {
        assert_eq!(buscar("aaab", "aab"), vec![1]);
    }

    #[test]
    fn solapes() {
        assert_eq!(buscar("aaaaaa", "aa"), vec![0, 1, 2, 3, 4]);
        assert_eq!(buscar("ababab", "abab"), vec![0, 2]);
    }

    #[test]
    fn no_aparece() {
        assert_eq!(buscar("abc", "abcd"), vec![]);
        assert_eq!(buscar("xyz", "q"), vec![]);
    }
}
