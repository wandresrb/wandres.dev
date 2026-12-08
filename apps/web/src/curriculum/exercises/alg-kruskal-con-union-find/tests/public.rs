use practice::{UnionFind, kruskal};

mod union_find {
    use super::*;

    #[test]
    fn traza_del_tema() {
        let mut uf = UnionFind::new(6);
        assert_eq!(uf.une(0, 2), true);
        assert_eq!(uf.padres(), [0, 1, 0, 3, 4, 5]);
        assert_eq!(uf.une(1, 2), true);
        assert_eq!(uf.une(3, 4), true);
        assert_eq!(uf.padres(), [0, 0, 0, 3, 3, 5]);
        assert_eq!(uf.une(4, 5), true);
        assert_eq!(uf.une(1, 3), true);
        assert_eq!(uf.padres(), [0, 0, 0, 0, 3, 3]);
    }

    #[test]
    fn comprime_al_rechazar() {
        let mut uf = UnionFind::new(6);
        assert_eq!(uf.une(0, 2), true);
        assert_eq!(uf.une(1, 2), true);
        assert_eq!(uf.une(3, 4), true);
        assert_eq!(uf.une(4, 5), true);
        assert_eq!(uf.une(1, 3), true);
        assert_eq!(uf.une(3, 5), false);
        assert_eq!(uf.padres(), [0, 0, 0, 0, 3, 0]);
        assert_eq!(uf.une(2, 4), false);
        assert_eq!(uf.padres(), [0, 0, 0, 0, 0, 0]);
    }

    #[test]
    fn empate_queda_a() {
        let mut uf = UnionFind::new(3);
        assert_eq!(uf.une(2, 0), true);
        assert_eq!(uf.padres(), [2, 1, 2]);
    }
}

mod kruskal {
    use super::*;

    #[test]
    fn seis_ciudades() {
        let aristas = [(0, 1, 4), (0, 2, 1), (1, 2, 2), (1, 3, 5), (2, 3, 8), (2, 4, 10), (3, 4, 2), (3, 5, 6), (4, 5, 3)];
        assert_eq!(kruskal(6, &aristas), (13, vec![(0, 2, 1), (1, 2, 2), (3, 4, 2), (4, 5, 3), (1, 3, 5)]));
    }

    #[test]
    fn desordenadas() {
        let aristas = [(1, 2, 2), (0, 1, 4), (0, 2, 1)];
        assert_eq!(kruskal(3, &aristas), (3, vec![(0, 2, 1), (1, 2, 2)]));
    }

    #[test]
    fn empate_por_u_v() {
        let aristas = [(1, 2, 5), (0, 2, 5), (0, 1, 5)];
        assert_eq!(kruskal(3, &aristas), (10, vec![(0, 1, 5), (0, 2, 5)]));
    }

    #[test]
    fn no_conexo() {
        let aristas = [(2, 3, 1), (0, 1, 2)];
        assert_eq!(kruskal(4, &aristas), (3, vec![(2, 3, 1), (0, 1, 2)]));
    }
}
