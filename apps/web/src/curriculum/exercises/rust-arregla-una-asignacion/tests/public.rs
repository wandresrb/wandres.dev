use practice::siguiente;

mod rust_leer_un_error {
    use super::*;

    #[test]
    fn despues_de_tres() {
        assert_eq!(siguiente(3), 4);
    }

    #[test]
    fn despues_de_cero() {
        assert_eq!(siguiente(0), 1);
    }
}
