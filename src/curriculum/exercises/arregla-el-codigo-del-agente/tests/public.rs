use practice::{suma_en_orden, unicos};

/// `n` números reproducibles (xorshift) entre 0 y `modulo - 1`.
fn datos(n: usize, modulo: u64) -> Vec<i64> {
    let mut x: u64 = 88172645463325252;
    (0..n)
        .map(|_| {
            x ^= x << 13;
            x ^= x >> 7;
            x ^= x << 17;
            (x % modulo) as i64
        })
        .collect()
}

mod estructura_equivocada {
    use super::*;

    #[test]
    fn pocos() {
        assert_eq!(unicos(&datos(1000, 1 << 40)), 1000);
        assert_eq!(suma_en_orden(datos(1000, 1000)), 249955593);
    }

    #[test]
    fn un_millon_de_unicos() {
        assert_eq!(unicos(&datos(1_000_000, 1 << 40)), 999999);
    }

    #[test]
    fn un_millon_en_cola() {
        assert_eq!(suma_en_orden(datos(1_000_000, 1000)), 249631724228076);
    }
}
