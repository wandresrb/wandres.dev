use practice::{costo_binaria, costo_ordenar, equilibrio};

mod ordenar_para_buscar {
    use super::*;

    #[test]
    fn cifras_de_300() {
        assert_eq!(costo_ordenar(300), 2189);
        assert_eq!(costo_binaria(300), 9);
        assert_eq!(equilibrio(300), Some(8));
    }

    #[test]
    fn potencia_de_dos() {
        assert_eq!(costo_ordenar(1024), 9217);
        assert_eq!(costo_binaria(1024), 11);
        assert_eq!(equilibrio(1024), Some(10));
    }

    #[test]
    fn empate_no_compensa() {
        assert_eq!(equilibrio(3), Some(4));
        assert_eq!(equilibrio(4), Some(6));
    }

    #[test]
    fn nunca() {
        assert_eq!(equilibrio(1), None);
        assert_eq!(equilibrio(2), None);
        assert_eq!(costo_ordenar(1), 0);
        assert_eq!(costo_binaria(1), 1);
    }
}
