use practice::componentes;

mod componentes_conexas {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        let p = componentes(9, &[(0, 1), (1, 2), (3, 4), (6, 7), (7, 8), (6, 8)]);
        assert_eq!(p.arranques.len(), 4);
        assert_eq!(p.arranques, [0, 3, 5, 6]);
        assert_eq!(p.comp[2], 0);
        assert_eq!(p.comp[5], 2);
        assert_eq!(p.comp[6], p.comp[8]);
        assert_ne!(p.comp[2], p.comp[3]);
    }

    #[test]
    fn sin_aristas() {
        let p = componentes(3, &[]);
        assert_eq!(p.arranques.len(), 3);
        assert_eq!(p.arranques, [0, 1, 2]);
    }

    #[test]
    fn arista_hacia_atras() {
        let p = componentes(4, &[(2, 0), (3, 1)]);
        assert_eq!(p.arranques.len(), 2);
        assert_eq!(p.comp[0], p.comp[2]);
        assert_eq!(p.comp[1], p.comp[3]);
    }
}
