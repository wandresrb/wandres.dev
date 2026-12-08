use practice::{partir, quicksort};

/// Parte `a[lo..=hi]` y devuelve el arreglo resultante con la posición del pivote.
fn partido(lo: usize, hi: usize, a: &[i64]) -> (Vec<i64>, usize) {
    let mut a = a.to_vec();
    let p = partir(&mut a, lo, hi);
    (a, p)
}

/// Ordena una copia y devuelve el resultado con el total de comparaciones.
fn ordenado(a: &[i64]) -> (Vec<i64>, u64) {
    let mut a = a.to_vec();
    let comparaciones = quicksort(&mut a);
    (a, comparaciones)
}

mod quicksort {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        let a = [7, 2, 1, 6, 8, 5, 3, 4];
        assert_eq!(partido(0, 7, &a), (vec![2, 1, 3, 4, 8, 5, 7, 6], 3));
        assert_eq!(ordenado(&a), (vec![1, 2, 3, 4, 5, 6, 7, 8], 14));
    }

    #[test]
    fn segundo_ejemplo() {
        let a = [3, 8, 2, 5, 1, 4];
        assert_eq!(partido(0, 5, &a), (vec![3, 2, 1, 4, 8, 5], 3));
        assert_eq!(ordenado(&a).1, 9);
    }

    #[test]
    fn ya_ordenado() {
        let a = [1, 2, 3, 4, 5, 6, 7, 8];
        assert_eq!(partido(0, 7, &a), (vec![1, 2, 3, 4, 5, 6, 7, 8], 7));
        assert_eq!(ordenado(&a).1, 28);
    }

    #[test]
    fn repetidos() {
        let a = [5, 5, 5];
        assert_eq!(partido(0, 2, &a), (vec![5, 5, 5], 2));
        assert_eq!(ordenado(&a).1, 3);
    }

    #[test]
    fn trozo_interior() {
        assert_eq!(partido(1, 3, &[9, 3, 1, 2, 0]), (vec![9, 1, 2, 3, 0], 2));
    }

    #[test]
    fn un_valor() {
        assert_eq!(partido(0, 0, &[9]), (vec![9], 0));
        assert_eq!(ordenado(&[9]).1, 0);
    }
}
