use practice::Etiquetas;

/// El potencial redondeado a tres decimales, como lo muestra el enunciado.
fn potencial(e: &Etiquetas) -> f64 {
    (e.potencial() * 1000.0).round() / 1000.0
}

/// Une los pares en orden y devuelve cuántas etiquetas reescribió cada unión.
fn unir_todo(e: &mut Etiquetas, pares: &[(usize, usize)]) -> Vec<u64> {
    pares.iter().map(|&(a, b)| e.unir(a, b)).collect()
}

mod metodo_del_potencial {
    use super::*;

    #[test]
    fn tema() {
        let mut e = Etiquetas::nuevo(8);
        assert_eq!(potencial(&e), 24.0);
        assert_eq!(e.unir(0, 1), 1);
        assert_eq!(potencial(&e), 22.0);
        assert_eq!(e.unir(2, 3), 1);
        assert_eq!(potencial(&e), 20.0);
        assert_eq!(e.unir(0, 2), 2);
        assert_eq!(potencial(&e), 16.0);
        assert_eq!(e.unir(0, 3), 0);
        assert_eq!(potencial(&e), 16.0);
    }

    #[test]
    fn el_menor_es_el_primero() {
        let mut e = Etiquetas::nuevo(8);
        let reescritas = unir_todo(&mut e, &[(0, 1), (2, 3), (0, 2), (4, 0)]);
        assert_eq!(reescritas, [1, 1, 2, 1]);
        assert_eq!(potencial(&e), 12.39);
        assert!(e.juntos(4, 3));
        assert!(!e.juntos(4, 5));
    }

    #[test]
    fn cadena() {
        let mut e = Etiquetas::nuevo(16);
        let pares: Vec<_> = (1..16).map(|b| (0, b)).collect();
        assert_eq!(unir_todo(&mut e, &pares), [1; 15]);
    }

    #[test]
    fn cadena_al_reves() {
        let mut e = Etiquetas::nuevo(16);
        let pares: Vec<_> = (1..16).map(|a| (a, 0)).collect();
        assert_eq!(unir_todo(&mut e, &pares), [1; 15]);
    }

    #[test]
    fn uno() {
        let e = Etiquetas::nuevo(1);
        assert_eq!(potencial(&e), 0.0);
        assert!(e.juntos(0, 0));
    }
}
