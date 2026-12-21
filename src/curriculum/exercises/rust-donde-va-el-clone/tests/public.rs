use practice::{antes_y_despues, doble_exclamacion, exclamar_si_es_corto};

fn texto_con_holgura(texto: &str) -> String {
    let mut nuevo = String::with_capacity(32);
    nuevo.push_str(texto);
    nuevo
}

mod rust_copy_y_clone {
    use super::*;

    #[test]
    fn antes_y_despues_de_hola() {
        assert_eq!(antes_y_despues(String::from("hola")), "hola / hola!");
    }

    #[test]
    fn antes_y_despues_de_nada() {
        assert_eq!(antes_y_despues(String::new()), " / !");
    }

    #[test]
    fn exclama_lo_corto() {
        assert_eq!(exclamar_si_es_corto(String::from("ya")), "ya!");
    }

    #[test]
    fn deja_lo_largo() {
        assert_eq!(exclamar_si_es_corto(String::from("ahora no")), "ahora no");
    }

    #[test]
    fn exclama_sin_pedir_memoria() {
        let texto = texto_con_holgura("vamos");
        let donde = texto.as_ptr();
        let exclamado = exclamar_si_es_corto(texto);
        assert_eq!(exclamado, "vamos!");
        assert_eq!(exclamado.as_ptr(), donde);
    }

    #[test]
    fn doble_exclamacion_de_hola() {
        assert_eq!(doble_exclamacion(String::from("hola")), "hola!!");
    }

    #[test]
    fn doble_exclamacion_de_nada() {
        assert_eq!(doble_exclamacion(String::new()), "!!");
    }
}
