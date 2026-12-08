use practice::Dirigido;

mod dfs {
    use super::*;

    #[test]
    fn ejemplo_del_tema() {
        let mut g = Dirigido::nuevo(6);
        g.arista(0, 1);
        g.arista(0, 2);
        g.arista(1, 3);
        g.arista(2, 3);
        g.arista(3, 4);
        g.arista(5, 4);
        let r = g.recorrer();
        assert_eq!(r.pre, [0, 1, 3, 4, 2, 5]);
        assert_eq!(r.post, [4, 3, 1, 2, 0, 5]);
        assert_eq!(r.ciclo, false);
        g.arista(4, 1);
        let r = g.recorrer();
        assert_eq!(r.ciclo, true);
    }

    #[test]
    fn triangulo_dirigido() {
        let mut g = Dirigido::nuevo(3);
        g.arista(0, 1);
        g.arista(1, 2);
        g.arista(2, 0);
        let r = g.recorrer();
        assert_eq!(r.pre, [0, 1, 2]);
        assert_eq!(r.post, [2, 1, 0]);
        assert_eq!(r.ciclo, true);
    }

    #[test]
    fn sin_aristas() {
        let mut g = Dirigido::nuevo(2);
        let r = g.recorrer();
        assert_eq!(r.pre, [0, 1]);
        assert_eq!(r.post, [0, 1]);
        assert_eq!(r.ciclo, false);
    }

    #[test]
    fn arista_a_cerrado() {
        let mut g = Dirigido::nuevo(2);
        g.arista(1, 0);
        let r = g.recorrer();
        assert_eq!(r.pre, [0, 1]);
        assert_eq!(r.post, [0, 1]);
        assert_eq!(r.ciclo, false);
    }

    #[test]
    fn bucle() {
        let mut g = Dirigido::nuevo(1);
        g.arista(0, 0);
        let r = g.recorrer();
        assert_eq!(r.ciclo, true);
    }
}
