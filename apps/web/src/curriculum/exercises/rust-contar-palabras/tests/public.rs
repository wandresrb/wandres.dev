use practice::{mas_larga, oraciones, palabras};

mod rust_match_y_bucles {
    use super::*;

    #[test]
    fn palabras_separadas_por_espacios() {
        assert_eq!(palabras("uno dos tres"), 3);
    }

    #[test]
    fn palabras_pegadas_a_una_coma() {
        assert_eq!(palabras("Lunes,martes y miércoles."), 4);
    }

    #[test]
    fn palabras_entre_signos() {
        assert_eq!(palabras("¡Hola! ¿Qué tal?"), 3);
    }

    #[test]
    fn los_numeros_no_son_palabras() {
        assert_eq!(palabras("año 2026, mes 11"), 2);
    }

    #[test]
    fn un_guion_separa() {
        assert_eq!(palabras("teórico-práctico"), 2);
    }

    #[test]
    fn texto_sin_letras() {
        assert_eq!(palabras("  ... 42 !"), 0);
    }

    #[test]
    fn dos_oraciones() {
        assert_eq!(oraciones("Hola. ¿Qué tal?"), 2);
    }

    #[test]
    fn puntos_suspensivos() {
        assert_eq!(oraciones("Espera... ya voy."), 2);
    }

    #[test]
    fn signos_seguidos_cierran_una() {
        assert_eq!(oraciones("¡¿Qué?!"), 1);
    }

    #[test]
    fn la_ultima_sin_punto() {
        assert_eq!(oraciones("Uno. Dos! Tres? Cuatro"), 4);
    }

    #[test]
    fn signos_sin_palabras() {
        assert_eq!(oraciones("... ?! 3."), 0);
    }

    #[test]
    fn oraciones_de_texto_vacio() {
        assert_eq!(oraciones(""), 0);
    }
}

mod rust_mutabilidad {
    use super::*;

    #[test]
    fn la_primera_es_la_mas_larga() {
        assert_eq!(mas_larga("tres dos"), 4);
    }

    #[test]
    fn la_ultima_es_la_mas_larga() {
        assert_eq!(mas_larga("uno tres cinco"), 5);
    }

    #[test]
    fn letras_no_bytes() {
        assert_eq!(mas_larga("murciélago, sí"), 10);
    }

    #[test]
    fn mas_larga_sin_palabras() {
        assert_eq!(mas_larga("1, 2, 3"), 0);
    }

    #[test]
    fn mas_larga_de_texto_vacio() {
        assert_eq!(mas_larga(""), 0);
    }
}
