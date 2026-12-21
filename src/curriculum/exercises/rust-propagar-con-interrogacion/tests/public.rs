use practice::{sumar, sumar_lineas};
use std::num::ParseIntError;

fn error_de(texto: &str) -> ParseIntError {
    texto.parse::<u32>().unwrap_err()
}

mod rust_operador_interrogacion {
    use super::*;

    #[test]
    fn una_linea() {
        assert_eq!(sumar("3,4,5"), Ok(12));
        assert_eq!(sumar(" 10 , 20 "), Ok(30));
    }

    #[test]
    fn una_parte_que_no_es_numero() {
        assert_eq!(sumar("3,x,5"), Err(error_de("x")));
    }

    #[test]
    fn una_parte_vacia() {
        assert_eq!(sumar("3,,5"), Err(error_de("")));
    }

    #[test]
    fn varias_lineas() {
        assert_eq!(sumar_lineas("1,2\n3\n4,5,6"), Ok(21));
    }

    #[test]
    fn el_error_sube_desde_una_linea() {
        assert_eq!(sumar_lineas("1,2\n3,y\n4"), Err(error_de("y")));
    }

    #[test]
    fn gana_el_primer_error() {
        assert_eq!(sumar_lineas("1\n2,\n3,z"), Err(error_de("")));
    }
}
