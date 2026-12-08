use practice::tarifa;

mod rust_match_y_bucles {
    use super::*;

    #[test]
    fn recien_entra() {
        assert_eq!(tarifa(0), 0);
    }

    #[test]
    fn quince_minutos_no_pagan() {
        assert_eq!(tarifa(15), 0);
    }

    #[test]
    fn dieciseis_minutos_pagan() {
        assert_eq!(tarifa(16), 3000);
    }

    #[test]
    fn una_hora_exacta() {
        assert_eq!(tarifa(60), 3000);
    }

    #[test]
    fn tres_horas_exactas() {
        assert_eq!(tarifa(180), 7000);
    }

    #[test]
    fn un_minuto_mas_de_tres_horas() {
        assert_eq!(tarifa(181), 12000);
    }

    #[test]
    fn un_dia_entero() {
        assert_eq!(tarifa(1440), 12000);
    }
}
