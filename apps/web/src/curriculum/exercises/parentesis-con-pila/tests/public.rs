use practice::{equilibrado, Pila};

mod pila {
    use super::*;

    #[test]
    fn pila_basica() {
        let mut p = Pila::default();
        p.push(1);
        p.push(2);
        assert_eq!(p.tope(), Some(2));
        assert_eq!(p.pop(), Some(2));
        assert_eq!(p.pop(), Some(1));
        assert_eq!(p.pop(), None);
        assert_eq!(p.len(), 0);
    }

    #[test]
    fn bien() {
        assert!(equilibrado("([]{})"));
        assert!(equilibrado("a(b)c"));
        assert!(equilibrado(""));
    }

    #[test]
    fn mal() {
        assert!(!equilibrado("(]"));
        assert!(!equilibrado("(("));
        assert!(!equilibrado(")("));
    }
}
