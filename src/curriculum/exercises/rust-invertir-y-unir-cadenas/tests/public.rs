use practice::{al_reves, es_palindromo, espejo, invertir, unir};

fn frase_con_holgura(texto: &str) -> String {
    let mut frase = String::with_capacity(64);
    frase.push_str(texto);
    frase
}

mod rust_mover {
    use super::*;

    #[test]
    fn invertir_una_palabra() {
        assert_eq!(invertir(String::from("hola")), "aloh");
        assert_eq!(invertir(String::from("a")), "a");
    }

    #[test]
    fn invertir_con_tildes() {
        assert_eq!(invertir(String::from("canción")), "nóicnac");
        assert_eq!(invertir(String::from("año")), "oña");
    }

    #[test]
    fn invertir_nada() {
        assert_eq!(invertir(String::new()), "");
    }

    #[test]
    fn unir_dos_palabras() {
        assert_eq!(unir(String::from("hola"), String::from("mundo")), "hola mundo");
        assert_eq!(unir(String::from("tres dos"), String::from("uno")), "tres dos uno");
    }

    #[test]
    fn unir_con_vacios() {
        assert_eq!(unir(String::new(), String::from("mundo")), "mundo");
        assert_eq!(unir(String::from("hola"), String::new()), "hola");
        assert_eq!(unir(String::new(), String::new()), "");
    }

    #[test]
    fn unir_reusa_la_frase() {
        let frase = frase_con_holgura("buenos");
        let donde = frase.as_ptr();
        let unida = unir(frase, String::from("días"));
        assert_eq!(unida, "buenos días");
        assert_eq!(unida.as_ptr(), donde);
    }

    #[test]
    fn espejo_de_una_frase() {
        assert_eq!(espejo(String::from("hola mundo")), "aloh odnum");
        assert_eq!(espejo(String::from("anita lava la tina")), "atina aval al anit");
    }

    #[test]
    fn espejo_de_una_palabra() {
        assert_eq!(espejo(String::from("reloj")), "joler");
        assert_eq!(espejo(String::new()), "");
    }

    #[test]
    fn al_reves_de_una_frase() {
        assert_eq!(al_reves(String::from("uno dos tres")), "tres dos uno");
        assert_eq!(al_reves(String::from("el perro come")), "come perro el");
    }

    #[test]
    fn al_reves_de_una_palabra() {
        assert_eq!(al_reves(String::from("sola")), "sola");
        assert_eq!(al_reves(String::new()), "");
    }

    #[test]
    fn descifrar_un_mensaje() {
        let mensaje = "nos vemos en la plaza a las ocho";
        assert_eq!(
            al_reves(espejo(String::from(mensaje))),
            invertir(String::from(mensaje))
        );
        assert_eq!(
            al_reves(espejo(String::from("ohco sal a azalp al ne somev son"))),
            "nos vemos en la plaza a las ocho"
        );
    }
}

mod rust_copy_y_clone {
    use super::*;

    #[test]
    fn reconoce_un_palindromo() {
        assert!(es_palindromo(String::from("reconocer")));
        assert!(es_palindromo(String::from("ojo")));
    }

    #[test]
    fn descarta_lo_que_no_es() {
        assert!(!es_palindromo(String::from("hola")));
        assert!(!es_palindromo(String::from("ojos")));
    }

    #[test]
    fn palindromos_cortos() {
        assert!(es_palindromo(String::new()));
        assert!(es_palindromo(String::from("a")));
    }
}
