use practice::Csr;

mod csr {
    use super::*;

    #[test]
    fn ejemplo() {
        let g = Csr::construir(4, &[(0, 1), (0, 2), (2, 0), (2, 3)]);
        assert_eq!(g.inicio(), [0, 2, 2, 4, 4]);
        assert_eq!(g.destinos(), [1, 2, 0, 3]);
        assert_eq!(g.grado(1), 0);
        assert_eq!(g.vecinos(2), [0, 3]);
    }

    #[test]
    fn desordenadas() {
        let g = Csr::construir(4, &[(2, 3), (0, 2), (2, 0), (0, 1)]);
        assert_eq!(g.inicio(), [0, 2, 2, 4, 4]);
        assert_eq!(g.destinos(), [2, 1, 3, 0]);
        assert!(g.hay_arista(0, 1));
        assert!(!g.hay_arista(1, 0));
    }
}

mod lista_de_adyacencia {
    use super::*;

    #[test]
    fn entran() {
        let g = Csr::construir(3, &[(0, 2), (1, 2), (2, 0)]);
        assert_eq!(g.entran(2), [0, 1]);
        assert_eq!(g.entran(1), []);
        assert_eq!(g.vecinos(2), [0]);
    }
}
