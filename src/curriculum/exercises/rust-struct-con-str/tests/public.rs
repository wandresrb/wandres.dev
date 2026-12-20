use practice::Cita;

mod rust_structs_con_referencias {
    use super::*;

    #[test]
    fn separa_autor_y_texto() {
        let linea = String::from("Ada Lovelace: la máquina no origina nada");
        let cita = Cita::nueva(&linea);
        assert_eq!(cita.autor, "Ada Lovelace");
        assert_eq!(cita.texto, "la máquina no origina nada");
    }

    #[test]
    fn sin_autor() {
        let cita = Cita::nueva("sin firma");
        assert_eq!(cita.autor, "");
        assert_eq!(cita.texto, "sin firma");
    }

    #[test]
    fn corta_en_los_primeros_dos_puntos() {
        let cita = Cita::nueva("Grace Hopper: hora: ahora");
        assert_eq!(cita.autor, "Grace Hopper");
        assert_eq!(cita.texto, "hora: ahora");
    }

    #[test]
    fn apunta_dentro_de_la_linea() {
        let linea = String::from("Ada: notas");
        let cita = Cita::nueva(&linea);
        let rango = linea.as_bytes().as_ptr_range();
        assert_eq!(rango.contains(&cita.texto.as_ptr()), true);
    }
}

mod rust_elision_de_vidas {
    use super::*;

    #[test]
    fn texto_devuelve_el_texto() {
        let linea = String::from("Ada: notas");
        let cita = Cita::nueva(&linea);
        assert_eq!(cita.texto(), "notas");
    }

    #[test]
    fn el_texto_sobrevive_a_la_cita() {
        let linea = String::from("Ada Lovelace: la máquina no origina nada");
        let texto;
        {
            let cita = Cita::nueva(&linea);
            texto = cita.texto();
        }
        assert_eq!(texto, "la máquina no origina nada");
    }
}
