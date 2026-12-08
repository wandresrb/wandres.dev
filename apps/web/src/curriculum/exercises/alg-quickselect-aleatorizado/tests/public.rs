use practice::{kesimo, Azar, Cuenta};

/// Qué tan lejos se puede ir: unas pocas comparaciones por elemento.
fn tope(n: usize) -> u64 {
    12 * n as u64 + 100
}

/// El k-ésimo menor de `a` y cuántas comparaciones costó.
fn kesimo_contado(a: &[i64], k: usize, semilla: u64) -> (i64, u64) {
    let mut azar = Azar::new(semilla);
    let mut cuenta = Cuenta::default();
    let v = kesimo(a, k, &mut azar, &mut cuenta);
    (v, cuenta.0)
}

/// Comprueba el valor y que no se pasó del tope de comparaciones.
fn assert_kesimo(a: &[i64], k: usize, semilla: u64, esperado: i64) {
    let (v, comparaciones) = kesimo_contado(a, k, semilla);
    assert_eq!(v, esperado);
    assert!(
        comparaciones <= tope(a.len()),
        "{comparaciones} comparaciones para {} valores: demasiadas (tope {})",
        a.len(),
        tope(a.len())
    );
}

/// Una mezcla reproducible de 1..=n.
fn permutacion(n: usize, semilla: u64) -> Vec<i64> {
    let mut a: Vec<i64> = (1..=n as i64).collect();
    let mut azar = Azar::new(semilla + 1);
    for i in (1..n).rev() {
        let j = azar.dame(i + 1);
        a.swap(i, j);
    }
    a
}

mod algoritmo_aleatorizado {
    use super::*;

    #[test]
    fn tema() {
        assert_kesimo(&[7, 2, 9, 4, 1, 8, 5], 4, 3, 5);
    }

    #[test]
    fn repetidos() {
        assert_kesimo(&[5, 5, 5, 5], 3, 1, 5);
        assert_kesimo(&[2, 2, 1, 3], 2, 9, 2);
    }

    #[test]
    fn uno() {
        assert_kesimo(&[3], 1, 4, 3);
    }

    #[test]
    fn ordenado_entero() {
        let a: Vec<i64> = (1..=3000).collect();
        assert_kesimo(&a, 3000, 1, 3000);
        assert_kesimo(&a, 1500, 2, 1500);
    }

    #[test]
    fn inverso() {
        let a: Vec<i64> = (1..=3000).rev().collect();
        assert_kesimo(&a, 1, 3, 1);
    }

    #[test]
    fn iguales() {
        assert_kesimo(&vec![0; 3000], 1500, 4, 0);
    }

    #[test]
    fn mezcla() {
        assert_kesimo(&permutacion(3000, 5), 1234, 5, 1234);
    }
}
