use practice::primera_palabra;

fn es_trozo_de(texto: &str, trozo: &str) -> bool {
    let desde = texto.as_ptr() as usize;
    let donde = trozo.as_ptr() as usize;
    donde >= desde && donde + trozo.len() <= desde + texto.len()
}

mod rust_slices {
    use super::*;

    #[test]
    fn dos_palabras() {
        assert_eq!(primera_palabra("hola mundo"), "hola");
    }

    #[test]
    fn una_sola_palabra() {
        assert_eq!(primera_palabra("sol"), "sol");
    }

    #[test]
    fn texto_vacio() {
        assert_eq!(primera_palabra(""), "");
    }

    #[test]
    fn solo_espacios() {
        assert_eq!(primera_palabra("   "), "");
    }

    #[test]
    fn salta_los_espacios_del_principio() {
        assert_eq!(primera_palabra("   buenas tardes"), "buenas");
    }

    #[test]
    fn letras_de_dos_bytes() {
        assert_eq!(primera_palabra("año nuevo"), "año");
        assert_eq!(primera_palabra("  ñandú veloz"), "ñandú");
    }

    #[test]
    fn la_puntuacion_es_parte_de_la_palabra() {
        assert_eq!(primera_palabra("¿qué tal?"), "¿qué");
    }

    #[test]
    fn presta_de_un_string() {
        let s = String::from("biblioteca pública");
        let palabra = primera_palabra(&s);
        assert_eq!(palabra, "biblioteca");
        assert!(es_trozo_de(&s, palabra));
    }

    #[test]
    fn no_copia_el_texto() {
        let texto = "   tres palabras juntas";
        assert!(es_trozo_de(texto, primera_palabra(texto)));
    }
}
