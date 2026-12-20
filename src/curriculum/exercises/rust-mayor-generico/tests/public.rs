use practice::mayor;

mod rust_genericos {
    use super::*;

    #[test]
    fn enteros() {
        assert_eq!(mayor(3, 7), 7);
        assert_eq!(mayor(-2, -9), -2);
    }

    #[test]
    fn decimales() {
        assert_eq!(mayor(2.5, 1.5), 2.5);
    }

    #[test]
    fn letras() {
        assert_eq!(mayor('a', 'z'), 'z');
    }

    #[test]
    fn textos() {
        assert_eq!(mayor("pera", "manzana"), "pera");
    }

    #[test]
    fn strings_que_se_mueven() {
        let a = String::from("ana");
        let b = String::from("beto");
        assert_eq!(mayor(a, b), "beto");
    }
}
