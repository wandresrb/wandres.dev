use practice::Top;

/// Procesa el valor y devuelve el array del heap tal como queda.
fn ver(t: &mut Top, v: i32) -> Vec<i32> {
    t.ver(v);
    t.heap().to_vec()
}

mod top_k {
    use super::*;

    #[test]
    fn flujo_del_tema() {
        let mut t = Top::nuevo(3);
        assert_eq!(ver(&mut t, 4), [4]);
        assert_eq!(ver(&mut t, 10), [4, 10]);
        assert_eq!(ver(&mut t, 3), [3, 10, 4]);
        assert_eq!(ver(&mut t, 8), [4, 10, 8]);
        assert_eq!(ver(&mut t, 6), [6, 10, 8]);
        assert_eq!(ver(&mut t, 12), [8, 10, 12]);
        assert_eq!(ver(&mut t, 1), [8, 10, 12]);
        assert_eq!(ver(&mut t, 9), [9, 10, 12]);
        assert_eq!(t.mayores(), [12, 10, 9]);
    }

    #[test]
    fn igual_a_la_raiz() {
        let mut t = Top::nuevo(2);
        assert_eq!(ver(&mut t, 5), [5]);
        assert_eq!(ver(&mut t, 7), [5, 7]);
        assert_eq!(ver(&mut t, 5), [5, 7]);
        assert_eq!(t.mayores(), [7, 5]);
    }

    #[test]
    fn k_uno() {
        let mut t = Top::nuevo(1);
        assert_eq!(ver(&mut t, 3), [3]);
        assert_eq!(ver(&mut t, 1), [3]);
        assert_eq!(ver(&mut t, 8), [8]);
        assert_eq!(t.mayores(), [8]);
    }

    #[test]
    fn sin_valores() {
        let t = Top::nuevo(4);
        assert_eq!(t.mayores(), []);
    }
}
