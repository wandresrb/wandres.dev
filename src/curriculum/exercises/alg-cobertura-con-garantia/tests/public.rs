use practice::cobertura;

/// La cobertura con sus vértices en orden creciente, y la cota.
fn cubrir(aristas: &[(u32, u32)]) -> (Vec<u32>, usize) {
    let (mut c, cota) = cobertura(aristas);
    c.sort_unstable();
    (c, cota)
}

mod aproximacion {
    use super::*;

    #[test]
    fn camino() {
        assert_eq!(cubrir(&[(0, 1), (1, 2), (2, 3)]), (vec![0, 1, 2, 3], 2));
    }

    #[test]
    fn estrella() {
        assert_eq!(cubrir(&[(0, 1), (0, 2), (0, 3)]), (vec![0, 1], 1));
    }

    #[test]
    fn orden_importa() {
        assert_eq!(cubrir(&[(1, 2), (0, 1), (2, 3)]), (vec![1, 2], 1));
    }

    #[test]
    fn vacio() {
        assert_eq!(cubrir(&[]), (vec![], 0));
    }

    #[test]
    fn lazo_y_repetida() {
        assert_eq!(cubrir(&[(5, 5), (5, 7), (2, 9), (2, 9)]), (vec![2, 5, 9], 2));
    }

    #[test]
    fn tema() {
        assert_eq!(cubrir(&[(0, 1), (0, 2), (1, 3), (2, 3), (3, 4), (4, 5), (2, 5)]), (vec![0, 1, 2, 3, 4, 5], 3));
    }

    #[test]
    fn mayor_grado_difiere() {
        assert_eq!(cubrir(&[(0, 1), (1, 2), (1, 3), (1, 4)]), (vec![0, 1], 1));
    }
}
