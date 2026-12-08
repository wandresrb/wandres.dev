use practice::Heap;

/// La propiedad del min-heap: ningún padre es mayor que sus hijos.
fn es_heap(h: &Heap) -> bool {
    let a = h.as_slice();
    (1..a.len()).all(|i| a[(i - 1) / 2] <= a[i])
}

/// Saca todo el heap: debe salir de menor a mayor.
fn vaciar(h: &mut Heap) -> Vec<i32> {
    std::iter::from_fn(|| h.pop()).collect()
}

mod subir_y_bajar {
    use super::*;

    #[test]
    fn construye_vacio() {
        let mut h = Heap::from_values(&[]);
        assert!(es_heap(&h));
        assert_eq!(h.len(), 0);
        assert_eq!(h.pop(), None);
    }

    #[test]
    fn construye_uno() {
        let mut h = Heap::from_values(&[4]);
        assert!(es_heap(&h));
        assert_eq!(h.pop(), Some(4));
        assert_eq!(h.pop(), None);
    }

    #[test]
    fn ejemplo_del_tema() {
        let mut h = Heap::from_values(&[15, 12, 9, 14, 3, 8, 11, 6, 2, 10]);
        assert!(es_heap(&h));
        assert_eq!(h.len(), 10);
        assert_eq!(vaciar(&mut h), [2, 3, 6, 8, 9, 10, 11, 12, 14, 15]);
    }

    #[test]
    fn baja_dos_niveles() {
        let mut h = Heap::from_values(&[9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
        assert!(es_heap(&h));
        assert_eq!(vaciar(&mut h), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    }

    #[test]
    fn ultimo_padre() {
        let mut h = Heap::from_values(&[5, 4, 3, 2, 1, 0]);
        assert!(es_heap(&h));
        assert_eq!(vaciar(&mut h), [0, 1, 2, 3, 4, 5]);
    }

    #[test]
    fn n_impar() {
        let mut h = Heap::from_values(&[7, 6, 5, 4, 3, 2, 1]);
        assert!(es_heap(&h));
        assert_eq!(vaciar(&mut h), [1, 2, 3, 4, 5, 6, 7]);
    }

    #[test]
    fn reconstruye() {
        let mut h = Heap::new();
        h.push(3);
        h.push(1);
        h = Heap::from_values(&[8, 7, 6, 5, 4, 3, 2, 1]);
        assert!(es_heap(&h));
        assert_eq!(vaciar(&mut h), [1, 2, 3, 4, 5, 6, 7, 8]);
        assert_eq!(h.len(), 0);
    }

    #[test]
    fn construye_y_sigue() {
        let mut h = Heap::from_values(&[10, 9, 8, 7, 6]);
        h.push(1);
        assert!(es_heap(&h));
        assert_eq!(h.pop(), Some(1));
        h.push(11);
        assert_eq!(h.pop(), Some(6));
        assert!(es_heap(&h));
        assert_eq!(vaciar(&mut h), [7, 8, 9, 10, 11]);
    }

    #[test]
    fn extremos() {
        let mut h = Heap::from_values(&[i32::MAX, 0, i32::MIN, 5, -1]);
        assert!(es_heap(&h));
        assert_eq!(vaciar(&mut h), [i32::MIN, -1, 0, 5, i32::MAX]);
    }

    #[test]
    fn sube_y_baja_sin_build() {
        let mut h = Heap::new();
        for v in [6, 5, 4, 3, 2, 1] {
            h.push(v);
        }
        assert_eq!(vaciar(&mut h), [1, 2, 3, 4, 5, 6]);
    }
}
