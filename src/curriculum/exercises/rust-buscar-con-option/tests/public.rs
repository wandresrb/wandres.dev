use practice::{posicion, turno};

const FILA: [&str; 4] = ["Ada", "Grace", "Alan", "Grace"];

mod rust_option {
    use super::*;

    #[test]
    fn encuentra_al_primero() {
        assert_eq!(posicion(&FILA, "Ada"), Some(0));
    }

    #[test]
    fn encuentra_al_ultimo() {
        assert_eq!(posicion(&FILA, "Alan"), Some(2));
    }

    #[test]
    fn con_nombre_repetido_da_la_primera_vez() {
        assert_eq!(posicion(&FILA, "Grace"), Some(1));
    }

    #[test]
    fn sin_el_nombre_da_none() {
        assert_eq!(posicion(&FILA, "Edsger"), None);
    }

    #[test]
    fn en_una_fila_vacia_da_none() {
        assert_eq!(posicion(&[], "Ada"), None);
    }

    #[test]
    fn el_turno_empieza_en_uno() {
        assert_eq!(turno(&FILA, "Ada"), "Ada tiene el turno 1");
        assert_eq!(turno(&FILA, "Alan"), "Alan tiene el turno 3");
    }

    #[test]
    fn sin_turno_lo_dice() {
        assert_eq!(turno(&FILA, "Edsger"), "Edsger no está en la fila");
    }
}
