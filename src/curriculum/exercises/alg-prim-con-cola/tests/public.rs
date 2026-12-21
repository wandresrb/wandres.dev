use practice::prim;

mod prim {
    use super::*;

    #[test]
    fn triangulo() {
        let aristas = [(0, 1, 2), (1, 2, 2), (0, 2, 3)];
        assert_eq!(prim(3, &aristas), [(0, 1, 2), (1, 2, 2)]);
    }

    #[test]
    fn arista_mejor() {
        let aristas = [(0, 1, 7), (0, 2, 2), (1, 2, 3), (2, 3, 8), (1, 3, 1)];
        assert_eq!(prim(4, &aristas), [(0, 2, 2), (2, 1, 3), (1, 3, 1)]);
    }

    #[test]
    fn la_barata_espera() {
        let aristas = [(1, 2, 1), (0, 1, 5), (0, 2, 6)];
        assert_eq!(prim(3, &aristas), [(0, 1, 5), (1, 2, 1)]);
    }

    #[test]
    fn seis_ciudades() {
        let aristas = [
            (0, 1, 4), (0, 2, 1), (1, 2, 2), (1, 3, 5), (2, 3, 8),
            (2, 4, 10), (3, 4, 2), (3, 5, 6), (4, 5, 3),
        ];
        assert_eq!(
            prim(6, &aristas),
            [(0, 2, 1), (2, 1, 2), (1, 3, 5), (3, 4, 2), (4, 5, 3)]
        );
    }

    #[test]
    fn no_conexo() {
        let aristas = [(0, 1, 2), (2, 3, 1)];
        assert_eq!(prim(4, &aristas), [(0, 1, 2)]);
    }

    #[test]
    fn sin_aristas() {
        assert_eq!(prim(1, &[]), []);
    }
}
