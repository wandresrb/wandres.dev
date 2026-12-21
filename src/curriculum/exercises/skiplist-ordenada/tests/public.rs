use practice::Skiplist;

/// Inserta las claves `0..n` con alturas pseudoaleatorias (reproducibles).
fn con_monedas(n: i64) -> Skiplist {
    let mut s = Skiplist::default();
    let mut x: u32 = 12345;
    for k in 0..n {
        x = x.wrapping_mul(1664525).wrapping_add(1013904223);
        let altura = ((x >> 8).trailing_ones() as usize).min(15);
        s.insertar(k, altura);
    }
    s
}

mod skiplist {
    use super::*;

    #[test]
    fn ejemplo() {
        let mut s = Skiplist::default();
        assert!(s.insertar(5, 0));
        assert!(s.insertar(10, 1));
        assert!(s.insertar(30, 2));
        assert!(s.insertar(50, 1));
        assert!(s.contiene(50));
        assert_eq!(s.pasos(), 2);
        assert_eq!(s.orden(), [5, 10, 30, 50]);
        assert!(!s.contiene(7));
    }

    #[test]
    fn repetida() {
        let mut s = Skiplist::default();
        assert!(s.insertar(5, 0));
        assert!(!s.insertar(5, 3));
        assert_eq!(s.orden(), [5]);
        assert!(s.contiene(5));
    }

    #[test]
    fn moneda() {
        let mut s = con_monedas(1024);
        assert!(s.contiene(1000));
        assert!(!s.contiene(2000));
    }
}
