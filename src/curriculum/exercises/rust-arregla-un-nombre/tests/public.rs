use practice::despedida;

mod rust_leer_un_error {
    use super::*;

    #[test]
    fn despide_a_ada() {
        assert_eq!(despedida("Ada"), "Adiós, Ada!");
    }

    #[test]
    fn despide_a_otro_nombre() {
        assert_eq!(despedida("Grace"), "Adiós, Grace!");
    }
}
