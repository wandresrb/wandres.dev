use practice::{agrupar_por_inicial, frecuencias, palabras, top_k};
use std::collections::HashMap;

const TEXTO: &str = "El mar, el sol y el cielo. ¡El mar otra vez! Sol, sal y mar.";

fn lista(ps: &[&str]) -> Vec<String> {
    ps.iter().map(|p| p.to_string()).collect()
}

fn tabla(pares: &[(&str, usize)]) -> HashMap<String, usize> {
    pares.iter().map(|(p, n)| (p.to_string(), *n)).collect()
}

fn pares(ps: &[(&str, usize)]) -> Vec<(String, usize)> {
    ps.iter().map(|(p, n)| (p.to_string(), *n)).collect()
}

fn grupos(gs: &[(char, &[&str])]) -> HashMap<char, Vec<String>> {
    gs.iter().map(|(c, ps)| (*c, lista(ps))).collect()
}

mod rust_iteradores_perezosos {
    use super::*;

    #[test]
    fn palabras_de_una_frase() {
        assert_eq!(palabras("hola mundo"), lista(&["hola", "mundo"]));
    }

    #[test]
    fn palabras_sin_puntuacion_ni_mayusculas() {
        assert_eq!(
            palabras(TEXTO),
            lista(&[
                "el", "mar", "el", "sol", "y", "el", "cielo", "el", "mar", "otra", "vez", "sol",
                "sal", "y", "mar",
            ])
        );
    }

    #[test]
    fn palabras_con_acentos() {
        assert_eq!(palabras("Él comió AÑO"), lista(&["él", "comió", "año"]));
    }

    #[test]
    fn palabras_de_un_texto_sin_letras() {
        assert_eq!(palabras(" ¡¿...?! 42 "), lista(&[]));
    }
}

mod rust_vec_y_hashmap {
    use super::*;

    #[test]
    fn frecuencias_del_texto() {
        assert_eq!(
            frecuencias(&palabras(TEXTO)),
            tabla(&[
                ("el", 4),
                ("mar", 3),
                ("sol", 2),
                ("y", 2),
                ("cielo", 1),
                ("otra", 1),
                ("vez", 1),
                ("sal", 1),
            ])
        );
    }

    #[test]
    fn frecuencias_sin_palabras() {
        assert_eq!(frecuencias(&[]), tabla(&[]));
    }

    #[test]
    fn agrupar_el_texto() {
        assert_eq!(
            agrupar_por_inicial(&palabras(TEXTO)),
            grupos(&[
                ('e', &["el"]),
                ('m', &["mar"]),
                ('s', &["sal", "sol"]),
                ('y', &["y"]),
                ('c', &["cielo"]),
                ('o', &["otra"]),
                ('v', &["vez"]),
            ])
        );
    }

    #[test]
    fn agrupar_con_acentos() {
        assert_eq!(
            agrupar_por_inicial(&lista(&["árbol", "año", "ala", "árbol"])),
            grupos(&[('á', &["árbol"]), ('a', &["ala", "año"])])
        );
    }
}

mod rust_closures_y_capturas {
    use super::*;

    #[test]
    fn top_3_del_texto() {
        let f = frecuencias(&palabras(TEXTO));
        assert_eq!(top_k(&f, 3, 1), pares(&[("el", 4), ("mar", 3), ("sol", 2)]));
    }

    #[test]
    fn empates_en_orden_alfabetico() {
        let f = tabla(&[("vez", 1), ("sal", 1), ("cielo", 1), ("otra", 1)]);
        assert_eq!(
            top_k(&f, 3, 1),
            pares(&[("cielo", 1), ("otra", 1), ("sal", 1)])
        );
    }

    #[test]
    fn solo_palabras_con_minimo_de_letras() {
        let f = frecuencias(&palabras(TEXTO));
        assert_eq!(
            top_k(&f, 4, 3),
            pares(&[("mar", 3), ("sol", 2), ("cielo", 1), ("otra", 1)])
        );
    }

    #[test]
    fn el_minimo_cuenta_letras_no_bytes() {
        let f = tabla(&[("año", 5), ("mesa", 1)]);
        assert_eq!(top_k(&f, 2, 4), pares(&[("mesa", 1)]));
    }

    #[test]
    fn k_mayor_que_las_palabras() {
        let f = tabla(&[("sol", 2), ("mar", 2)]);
        assert_eq!(top_k(&f, 10, 1), pares(&[("mar", 2), ("sol", 2)]));
    }
}
