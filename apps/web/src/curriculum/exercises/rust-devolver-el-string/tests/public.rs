use practice::cerrar;

fn frase_con_holgura(texto: &str) -> String {
    let mut frase = String::with_capacity(32);
    frase.push_str(texto);
    frase
}

mod rust_mover {
    use super::*;

    #[test]
    fn agrega_el_punto() {
        assert_eq!(cerrar(String::from("Hola")), "Hola.");
    }

    #[test]
    fn no_repite_el_punto() {
        assert_eq!(cerrar(String::from("Ya llegamos.")), "Ya llegamos.");
    }

    #[test]
    fn frase_vacia() {
        assert_eq!(cerrar(String::new()), ".");
    }

    #[test]
    fn devuelve_el_mismo_texto() {
        let frase = frase_con_holgura("Nos vemos");
        let donde = frase.as_ptr();
        let cerrada = cerrar(frase);
        assert_eq!(cerrada, "Nos vemos.");
        assert_eq!(cerrada.as_ptr(), donde);
    }
}
