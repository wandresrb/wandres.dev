use practice::Heap;

fn heap_con(valores: &[i32]) -> Heap {
    let mut h = Heap::new();
    for &v in valores {
        h.push(v);
    }
    h
}

fn vaciar(h: &mut Heap) -> Vec<i32> {
    std::iter::from_fn(|| h.pop()).collect()
}

mod subir_y_bajar {
    use super::*;

    #[test]
    fn heap_vacio() {
        let mut h = Heap::new();
        assert_eq!(h.len(), 0);
        assert_eq!(h.pop(), None);
        assert_eq!(h.len(), 0);
    }

    #[test]
    fn un_elemento() {
        let mut h = heap_con(&[7]);
        assert_eq!(h.len(), 1);
        assert_eq!(h.pop(), Some(7));
        assert_eq!(h.pop(), None);
        assert_eq!(h.len(), 0);
    }

    #[test]
    fn sube_hasta_la_raiz() {
        let mut h = heap_con(&[50, 40, 30, 20, 10]);
        assert_eq!(vaciar(&mut h), [10, 20, 30, 40, 50]);
    }

    #[test]
    fn baja_por_el_hijo_menor() {
        let mut h = heap_con(&[1, 5, 2, 9, 8, 3, 4]);
        assert_eq!(vaciar(&mut h), [1, 2, 3, 4, 5, 8, 9]);
    }

    #[test]
    fn baja_por_el_hijo_derecho() {
        let mut h = heap_con(&[1, 8, 2, 9, 7, 3, 6]);
        assert_eq!(vaciar(&mut h), [1, 2, 3, 6, 7, 8, 9]);
    }

    #[test]
    fn baja_hasta_el_fondo() {
        let mut h = heap_con(&(1..=15).collect::<Vec<_>>());
        assert_eq!(vaciar(&mut h), (1..=15).collect::<Vec<_>>());
    }

    #[test]
    fn extremos() {
        let mut h = heap_con(&[i32::MIN, i32::MAX, 0, -1, 1]);
        assert_eq!(vaciar(&mut h), [i32::MIN, -1, 0, 1, i32::MAX]);
    }

    #[test]
    fn duplicados() {
        let mut h = heap_con(&[3, 1, 3, 1, 2, 2]);
        assert_eq!(vaciar(&mut h), [1, 1, 2, 2, 3, 3]);
    }

    #[test]
    fn intercalado() {
        let mut h = Heap::new();
        h.push(5);
        h.push(3);
        assert_eq!(h.pop(), Some(3));
        h.push(4);
        h.push(1);
        assert_eq!(h.pop(), Some(1));
        assert_eq!(h.len(), 2);
        assert_eq!(vaciar(&mut h), [4, 5]);
    }
}

mod heap_binario {
    use super::*;

    #[test]
    fn lee_el_arbol_en_el_array() {
        let mut h = heap_con(&[9, 4, 7, 1, 8, 2, 6, 3, 5]);
        assert_eq!(vaciar(&mut h), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    }
}
