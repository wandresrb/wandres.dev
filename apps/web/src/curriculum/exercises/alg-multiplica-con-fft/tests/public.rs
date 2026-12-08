use practice::{C, fft, multiplica};

/// La transformada de `v`, con cada valor escrito como `re,im` y tres decimales.
fn dft(v: &[f64]) -> Vec<String> {
    let a: Vec<C> = v.iter().map(|&x| C::new(x, 0.0)).collect();
    let decimal = |x: f64| format!("{:.3}", (x * 1000.0).round() / 1000.0 + 0.0);
    fft(&a, C::raiz(v.len())).iter().map(|z| format!("{},{}", decimal(z.re), decimal(z.im))).collect()
}

/// El producto de polinomios por definición, para comparar con la FFT.
fn producto_directo(a: &[i64], b: &[i64]) -> Vec<i64> {
    let mut r = vec![0; a.len() + b.len() - 1];
    for (i, x) in a.iter().enumerate() {
        for (j, y) in b.iter().enumerate() {
            r[i + j] += x * y;
        }
    }
    r
}

/// `n` enteros entre -1000 y 1000, siempre los mismos para una misma semilla.
fn coeficientes(n: usize, semilla: u64) -> Vec<i64> {
    let mut x = semilla;
    (0..n)
        .map(|_| {
            x = x.wrapping_mul(6364136223846793005).wrapping_add(1442695040888963407);
            ((x >> 33) % 2001) as i64 - 1000
        })
        .collect()
}

mod fft {
    use super::*;

    #[test]
    fn multiplica_0() {
        assert_eq!(multiplica(&[1, 2], &[3, 4]), [3, 10, 8]);
    }

    #[test]
    fn multiplica_1() {
        assert_eq!(multiplica(&[5], &[7]), [35]);
    }

    #[test]
    fn multiplica_2() {
        assert_eq!(multiplica(&[1, 0, -1], &[1, 1]), [1, 1, -1, -1]);
    }

    #[test]
    fn multiplica_3() {
        assert_eq!(multiplica(&[0, 0, 3], &[0, 2]), [0, 0, 0, 6]);
    }

    #[test]
    fn multiplica_4() {
        assert_eq!(multiplica(&[1, 1, 1, 1], &[1, 1, 1, 1, 1]), [1, 2, 3, 4, 4, 3, 2, 1]);
    }

    #[test]
    fn multiplica_5() {
        assert_eq!(multiplica(&[1000, -1000, 1000], &[999, 998, -997, 3]), [999000, -1000, -996000, 1998000, -1000000, 3000]);
    }

    #[test]
    fn multiplica_6() {
        assert_eq!(multiplica(&[7, 0, 0, 0, 0], &[1, 0, 0, 2]), [7, 0, 0, 14, 0, 0, 0, 0]);
    }

    #[test]
    fn dft_0() {
        assert_eq!(dft(&[1.0, 2.0, 0.0, 0.0]), ["3.000,0.000", "1.000,2.000", "-1.000,0.000", "1.000,-2.000"]);
    }

    #[test]
    fn dft_1() {
        assert_eq!(dft(&[1.0, 0.0, 2.0, 1.0]), ["4.000,0.000", "-1.000,-1.000", "2.000,0.000", "-1.000,1.000"]);
    }

    #[test]
    fn dft_2() {
        assert_eq!(dft(&[3.0, 1.0, 2.0, 0.0]), ["6.000,0.000", "1.000,1.000", "4.000,0.000", "1.000,-1.000"]);
    }

    #[test]
    fn dft_3() {
        assert_eq!(dft(&[1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0]), ["36.000,0.000", "-4.000,-9.657", "-4.000,-4.000", "-4.000,-1.657", "-4.000,0.000", "-4.000,1.657", "-4.000,4.000", "-4.000,9.657"]);
    }

    #[test]
    fn dft_4() {
        assert_eq!(dft(&[4.0]), ["4.000,0.000"]);
    }

    #[test]
    fn grande() {
        let a = coeficientes(300, 1);
        let b = coeficientes(300, 2);
        assert_eq!(multiplica(&a, &b), producto_directo(&a, &b));
    }
}
