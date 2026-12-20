use practice::Grafo;

mod bfs {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        let mut g = Grafo::nuevo(8);
        g.arista(0, 1);
        g.arista(0, 2);
        g.arista(1, 3);
        g.arista(2, 3);
        g.arista(2, 4);
        g.arista(3, 5);
        g.arista(4, 5);
        g.arista(6, 7);
        let r = g.bfs(0);
        assert_eq!(r.orden, [0, 1, 2, 3, 4, 5]);
        assert_eq!(r.dist[5], Some(3));
        assert_eq!(r.dist[6], None);
        assert_eq!(r.camino(5), Some(vec![0, 1, 3, 5]));
        assert_eq!(r.camino(6), None);
        assert_eq!(r.pico, 2);
    }

    #[test]
    fn triangulo() {
        let mut g = Grafo::nuevo(3);
        g.arista(0, 1);
        g.arista(0, 2);
        g.arista(1, 2);
        let r = g.bfs(0);
        assert_eq!(r.orden, [0, 1, 2]);
        assert_eq!(r.dist[2], Some(1));
        assert_eq!(r.pico, 2);
    }

    #[test]
    fn desde_otro_vertice() {
        let mut g = Grafo::nuevo(4);
        g.arista(3, 1);
        g.arista(1, 0);
        g.arista(0, 2);
        let r = g.bfs(2);
        assert_eq!(r.orden, [2, 0, 1, 3]);
        assert_eq!(r.camino(3), Some(vec![2, 0, 1, 3]));
        assert_eq!(r.camino(2), Some(vec![2]));
    }

    #[test]
    fn estrella() {
        let mut g = Grafo::nuevo(5);
        g.arista(0, 4);
        g.arista(0, 2);
        g.arista(0, 3);
        g.arista(0, 1);
        let r = g.bfs(0);
        assert_eq!(r.orden, [0, 1, 2, 3, 4]);
        assert_eq!(r.pico, 4);
    }
}
