use practice::Fraccion;

mod rust_traits {
    use super::*;

    #[test]
    fn tres_cuartos() {
        assert_eq!(format!("{}", Fraccion { num: 3, den: 4 }), "3/4");
    }

    #[test]
    fn negativa() {
        assert_eq!(format!("{}", Fraccion { num: -1, den: 2 }), "-1/2");
    }

    #[test]
    fn denominador_uno() {
        assert_eq!(format!("{}", Fraccion { num: 5, den: 1 }), "5");
        assert_eq!(format!("{}", Fraccion { num: 0, den: 1 }), "0");
    }

    #[test]
    fn dentro_de_otro_texto() {
        let mitad = Fraccion { num: 1, den: 2 };
        assert_eq!(format!("la mitad es {mitad}."), "la mitad es 1/2.");
    }
}
