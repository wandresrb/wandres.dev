use practice::{hasta, mas_largo};

mod rust_anotar_vidas {
    use super::*;

    #[test]
    fn devuelve_el_mas_largo() {
        assert_eq!(mas_largo("abeto", "pino"), "abeto");
        assert_eq!(mas_largo("sol", "luna"), "luna");
    }

    #[test]
    fn con_empate_devuelve_el_primero() {
        assert_eq!(mas_largo("mar", "sol"), "mar");
    }

    #[test]
    fn presta_de_dos_strings() {
        let a = String::from("abeto");
        let b = String::from("pino");
        let r = mas_largo(&a, &b);
        assert_eq!(r, "abeto");
    }

    #[test]
    fn corta_antes_del_separador() {
        assert_eq!(hasta("clave=valor", "="), "clave");
        assert_eq!(hasta("a, b, c", ", "), "a");
    }

    #[test]
    fn sin_separador_devuelve_todo() {
        assert_eq!(hasta("sin separador", "="), "sin separador");
    }

    #[test]
    fn el_texto_sobrevive_al_separador() {
        let linea = String::from("puerto=8080");
        let clave;
        {
            let separador = String::from("=");
            clave = hasta(&linea, &separador);
        }
        assert_eq!(clave, "puerto");
    }
}
