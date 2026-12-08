use practice::Trie;

mod trie {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut t = Trie::default();
        assert!(t.insertar("sal"));
        assert!(t.insertar("sala"));
        assert!(!t.contiene("sa"));
        assert!(t.contiene("sal"));
        assert_eq!(t.con_prefijo("sa"), 2);
        assert_eq!(t.nodos(), 5);
    }

    #[test]
    fn repetida() {
        let mut t = Trie::default();
        assert!(t.insertar("sol"));
        assert!(!t.insertar("sol"));
        assert_eq!(t.con_prefijo("s"), 1);
        assert_eq!(t.con_prefijo("x"), 0);
    }
}
