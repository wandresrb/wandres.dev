use practice::Semaforo;

mod rust_enums_y_exhaustividad {
    use super::*;

    #[test]
    fn el_ciclo_de_tres_colores() {
        assert_eq!(Semaforo::Rojo.siguiente(), Semaforo::Verde);
        assert_eq!(Semaforo::Verde.siguiente(), Semaforo::Amarillo);
        assert_eq!(Semaforo::Amarillo.siguiente(), Semaforo::Rojo);
    }

    #[test]
    fn el_intermitente_vuelve_a_rojo() {
        assert_eq!(Semaforo::Intermitente.siguiente(), Semaforo::Rojo);
    }

    #[test]
    fn solo_se_pasa_en_verde_de_dia() {
        assert_eq!(Semaforo::Rojo.puede_pasar(), false);
        assert_eq!(Semaforo::Verde.puede_pasar(), true);
        assert_eq!(Semaforo::Amarillo.puede_pasar(), false);
    }

    #[test]
    fn con_intermitente_se_pasa_con_cuidado() {
        assert_eq!(Semaforo::Intermitente.puede_pasar(), true);
    }
}
