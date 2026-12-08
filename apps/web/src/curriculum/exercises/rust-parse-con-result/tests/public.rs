use practice::meses;
use std::num::ParseIntError;

fn error_de(texto: &str) -> ParseIntError {
    texto.parse::<u32>().unwrap_err()
}

mod rust_result_y_panic {
    use super::*;

    #[test]
    fn treinta_años() {
        assert_eq!(meses("30"), Ok(360));
    }

    #[test]
    fn cero_años() {
        assert_eq!(meses("0"), Ok(0));
    }

    #[test]
    fn edad_en_letras() {
        assert_eq!(meses("treinta"), Err(error_de("treinta")));
    }

    #[test]
    fn edad_vacia() {
        assert_eq!(meses(""), Err(error_de("")));
    }

    #[test]
    fn edad_negativa() {
        assert_eq!(meses("-4"), Err(error_de("-4")));
    }
}
