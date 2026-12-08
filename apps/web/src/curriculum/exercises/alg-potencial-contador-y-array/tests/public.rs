use practice::{Arreglo, Contador, Paso};

/// `(real, potencial, amortizado)` de un paso, para compararlo de una vez.
fn tupla(p: Paso) -> (i64, i64, i64) {
    (p.real, p.potencial, p.amortizado)
}

mod metodo_del_potencial {
    use super::*;

    #[test]
    fn contador() {
        let mut c = Contador::default();
        let pasos: Vec<_> = (0..16).map(|_| tupla(c.incrementar())).collect();
        assert_eq!(
            pasos,
            [
                (1, 1, 2), (2, 1, 2), (1, 2, 2), (3, 1, 2),
                (1, 2, 2), (2, 2, 2), (1, 3, 2), (4, 1, 2),
                (1, 2, 2), (2, 2, 2), (1, 3, 2), (3, 2, 2),
                (1, 3, 2), (2, 3, 2), (1, 4, 2), (5, 1, 2),
            ]
        );
    }

    #[test]
    fn arreglo() {
        let mut a = Arreglo::default();
        let pasos: Vec<_> = (0..17).map(|_| tupla(a.push())).collect();
        assert_eq!(
            pasos,
            [
                (1, 1, 2), (2, 2, 3), (3, 2, 3), (1, 4, 3),
                (5, 2, 3), (1, 4, 3), (1, 6, 3), (1, 8, 3),
                (9, 2, 3), (1, 4, 3), (1, 6, 3), (1, 8, 3),
                (1, 10, 3), (1, 12, 3), (1, 14, 3), (1, 16, 3),
                (17, 2, 3),
            ]
        );
    }

    #[test]
    fn intercalados() {
        let mut c = Contador::default();
        let mut a = Arreglo::default();
        let pasos = [
            tupla(c.incrementar()),
            tupla(a.push()),
            tupla(c.incrementar()),
            tupla(a.push()),
            tupla(c.incrementar()),
            tupla(a.push()),
        ];
        assert_eq!(
            pasos,
            [(1, 1, 2), (1, 1, 2), (2, 1, 2), (2, 2, 3), (1, 2, 2), (3, 2, 3)]
        );
    }
}
