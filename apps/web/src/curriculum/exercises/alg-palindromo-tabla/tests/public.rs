use practice::tabla;

/// La celda `t[i][j]` de la tabla de `s`.
fn celda(s: &str, i: usize, j: usize) -> usize {
    tabla(s.as_bytes())[i][j]
}

/// La respuesta para toda la cadena: `t[0][n - 1]`.
fn largo(s: &str) -> usize {
    celda(s, 0, s.len() - 1)
}

mod orden_de_la_tabla {
    use super::*;

    #[test]
    fn una_letra() {
        assert_eq!(largo("x"), 1);
    }

    #[test]
    fn del_enunciado() {
        assert_eq!(largo("bcab"), 3);
        assert_eq!(celda("bcab", 0, 3), 3);
        assert_eq!(celda("bcab", 1, 3), 1);
        assert_eq!(celda("bcab", 3, 0), 0);
    }

    #[test]
    fn banana() {
        assert_eq!(largo("banana"), 5);
        assert_eq!(celda("banana", 1, 4), 3);
        assert_eq!(celda("banana", 2, 5), 3);
    }

    #[test]
    fn sin_repetidas() {
        assert_eq!(largo("reino"), 1);
    }

    #[test]
    fn pareja() {
        assert_eq!(largo("aa"), 2);
        assert_eq!(largo("ab"), 1);
    }
}
