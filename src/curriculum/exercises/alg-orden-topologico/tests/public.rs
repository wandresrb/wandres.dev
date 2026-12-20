use practice::orden;

mod orden_topologico {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        assert_eq!(orden(5, &[(1, 0), (1, 2), (0, 3), (2, 3), (3, 4)]), Some(vec![1, 2, 0, 3, 4]));
    }

    #[test]
    fn cadena() {
        assert_eq!(orden(3, &[(0, 1), (1, 2)]), Some(vec![0, 1, 2]));
    }

    #[test]
    fn sin_aristas() {
        assert_eq!(orden(3, &[]), Some(vec![2, 1, 0]));
    }

    #[test]
    fn dos_caminos_no_es_ciclo() {
        assert_eq!(orden(4, &[(0, 1), (0, 2), (1, 3), (2, 3)]), Some(vec![0, 2, 1, 3]));
    }

    #[test]
    fn ciclo_en_otra_pieza() {
        assert_eq!(orden(6, &[(0, 1), (0, 2), (1, 2), (3, 4), (4, 5), (5, 3)]), None);
    }

    #[test]
    fn ciclos_pequenos() {
        assert_eq!(orden(2, &[(0, 1), (1, 0)]), None);
        assert_eq!(orden(2, &[(1, 1)]), None);
    }
}
