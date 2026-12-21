use practice::Filtro;

/// Un filtro de `m` bits y `k` hashes con los códigos `0..cuantos` ya añadidos.
fn filtro_con(m: u64, k: u64, cuantos: u64) -> Filtro {
    let mut f = Filtro::nuevo(m, k);
    for c in 0..cuantos {
        f.anadir(c);
    }
    f
}

/// Cuántos de 100 000 códigos que nunca se añadieron el filtro dice que "quizá" están.
fn falsos_positivos(f: &Filtro) -> usize {
    (0..100_000u64).filter(|i| f.quiza(1 << 40 | i)).count()
}

/// Cuántos de los códigos `0..cuantos` el filtro niega (no debería negar ninguno).
fn negativos(f: &Filtro, cuantos: u64) -> usize {
    (0..cuantos).filter(|&c| !f.quiza(c)).count()
}

mod filtro_de_bloom {
    use super::*;

    #[test]
    fn lo_anadido_esta() {
        let mut f = Filtro::nuevo(1000, 3);
        f.anadir(5);
        f.anadir(9);
        assert!(f.quiza(5));
        assert!(f.quiza(9));
        assert!(!f.quiza(77));
        assert_eq!(f.unos(), 6);
    }

    #[test]
    fn sin_negativos() {
        let f = filtro_con(10000, 7, 1000);
        assert_eq!(falsos_positivos(&f), 833);
        assert_eq!(negativos(&f, 1000), 0);
    }

    #[test]
    fn se_llena() {
        let f = filtro_con(10000, 7, 3000);
        assert_eq!(falsos_positivos(&f), 38059);
        assert_eq!(negativos(&f, 3000), 0);
    }
}
