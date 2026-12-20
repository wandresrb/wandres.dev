use practice::{lineas_con, primera_linea, veces};

const NOTAS: &str = "rust compila antes de correr\n\
el compilador de rust lee todo el programa\n\
python corre línea por línea\n\
rust rust rust\n\
\n\
cargo run compila y corre";

mod rust_mutabilidad {
    use super::*;

    #[test]
    fn veces_en_una_linea() {
        assert_eq!(veces("rust compila antes de correr", "rust"), 1);
    }

    #[test]
    fn veces_en_todo_el_texto() {
        assert_eq!(veces(NOTAS, "rust"), 5);
        assert_eq!(veces(NOTAS, "corre"), 2);
    }

    #[test]
    fn veces_al_final_del_texto() {
        assert_eq!(veces("uno dos rust", "rust"), 1);
        assert_eq!(veces("rust dos rust", "rust"), 2);
    }

    #[test]
    fn veces_de_una_palabra_que_no_esta() {
        assert_eq!(veces(NOTAS, "java"), 0);
        assert_eq!(veces("", "rust"), 0);
    }
}

mod rust_proyecto_buscar_en_lineas {
    use super::*;

    #[test]
    fn solo_palabras_enteras() {
        assert_eq!(veces("compilador compila compilar", "compila"), 1);
    }

    #[test]
    fn lineas_que_la_tienen() {
        assert_eq!(lineas_con(NOTAS, "rust"), 3);
        assert_eq!(lineas_con(NOTAS, "compila"), 2);
    }

    #[test]
    fn una_linea_cuenta_una_vez() {
        assert_eq!(lineas_con("rust rust rust", "rust"), 1);
        assert_eq!(lineas_con("rust y rust\nnada\nrust", "rust"), 2);
    }

    #[test]
    fn lineas_sin_la_palabra() {
        assert_eq!(lineas_con(NOTAS, "java"), 0);
    }

    #[test]
    fn la_primera_linea_es_la_uno() {
        assert_eq!(primera_linea(NOTAS, "rust"), 1);
    }

    #[test]
    fn la_primera_y_no_la_ultima() {
        assert_eq!(primera_linea(NOTAS, "corre"), 3);
        assert_eq!(primera_linea(NOTAS, "compila"), 1);
    }

    #[test]
    fn las_lineas_vacias_tambien_cuentan() {
        assert_eq!(primera_linea(NOTAS, "cargo"), 6);
    }

    #[test]
    fn cero_si_no_esta() {
        assert_eq!(primera_linea(NOTAS, "java"), 0);
        assert_eq!(primera_linea("", "rust"), 0);
    }
}
