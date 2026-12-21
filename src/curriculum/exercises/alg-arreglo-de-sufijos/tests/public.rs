use practice::{construir, contar};

mod busqueda_en_cadenas {
    use super::*;

    #[test]
    fn construir_banana() {
        assert_eq!(construir("banana"), [5, 3, 1, 0, 4, 2]);
        assert_eq!(construir("cacao"), [1, 3, 0, 2, 4]);
    }

    #[test]
    fn construir_largo() {
        assert_eq!(construir("mississippi"), [10, 7, 4, 1, 0, 9, 8, 6, 3, 5, 2]);
        assert_eq!(construir("aaaa"), [3, 2, 1, 0]);
    }

    #[test]
    fn contar_banana() {
        let sufijos = construir("banana");
        assert_eq!(contar("banana", &sufijos, "ana"), 2);
        let sufijos = construir("banana");
        assert_eq!(contar("banana", &sufijos, "nab"), 0);
        let sufijos = construir("banana");
        assert_eq!(contar("banana", &sufijos, "a"), 3);
    }

    #[test]
    fn contar_con_solapes() {
        let sufijos = construir("mississippi");
        assert_eq!(contar("mississippi", &sufijos, "issi"), 2);
        let sufijos = construir("aaaa");
        assert_eq!(contar("aaaa", &sufijos, "aa"), 3);
    }

    #[test]
    fn patron_largo() {
        let sufijos = construir("abc");
        assert_eq!(contar("abc", &sufijos, "abcd"), 0);
        let sufijos = construir("abra");
        assert_eq!(contar("abra", &sufijos, "abra"), 1);
    }
}
