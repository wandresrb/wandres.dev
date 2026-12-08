use practice::vocales;

mod rust_match_y_bucles {
    use super::*;

    #[test]
    fn sin_vocales() {
        assert_eq!(vocales("prst"), 0);
    }

    #[test]
    fn con_tilde() {
        assert_eq!(vocales("canción"), 3);
    }

    #[test]
    fn las_cinco_vocales() {
        assert_eq!(vocales("murciélago"), 5);
    }

    #[test]
    fn con_dieresis() {
        assert_eq!(vocales("pingüino"), 4);
    }
}

mod rust_mutabilidad {
    use super::*;

    #[test]
    fn texto_vacio() {
        assert_eq!(vocales(""), 0);
    }

    #[test]
    fn una_sola_vocal() {
        assert_eq!(vocales("rust"), 1);
    }

    #[test]
    fn la_cuenta_sigue_entre_palabras() {
        assert_eq!(vocales("el sol sale temprano"), 7);
    }
}
