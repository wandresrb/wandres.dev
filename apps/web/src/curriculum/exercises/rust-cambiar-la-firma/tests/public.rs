use practice::{contar_vocales, firmar};

mod rust_prestamos {
    use super::*;

    #[test]
    fn cuenta_y_el_texto_sigue_aqui() {
        let texto = String::from("murciélago");
        assert_eq!(contar_vocales(&texto), 5);
        assert_eq!(texto, "murciélago");
    }

    #[test]
    fn cuenta_dos_veces_el_mismo_texto() {
        let texto = String::from("biblioteca");
        let primera = contar_vocales(&texto);
        let segunda = contar_vocales(&texto);
        assert_eq!((primera, segunda), (5, 5));
    }

    #[test]
    fn firma_la_carta_de_quien_llama() {
        let mut carta = String::from("Nos vemos el lunes.");
        firmar(&mut carta, "Ada");
        assert_eq!(carta, "Nos vemos el lunes.\n— Ada");
    }

    #[test]
    fn firma_dos_veces_la_misma_carta() {
        let mut carta = String::from("Listo.");
        firmar(&mut carta, "Ada");
        firmar(&mut carta, "Grace");
        assert_eq!(carta, "Listo.\n— Ada\n— Grace");
    }
}
