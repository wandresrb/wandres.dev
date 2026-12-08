use practice::{siguiente_token, tokens};

fn es_trozo_de(texto: &str, trozo: &str) -> bool {
    let desde = texto.as_ptr() as usize;
    let donde = trozo.as_ptr() as usize;
    donde >= desde && donde + trozo.len() <= desde + texto.len()
}

fn posicion(texto: &str, trozo: &str) -> usize {
    trozo.as_ptr() as usize - texto.as_ptr() as usize
}

mod rust_slices {
    use super::*;

    #[test]
    fn una_asignacion() {
        assert_eq!(tokens("x = 3 + y2"), ["x", "=", "3", "+", "y2"]);
    }

    #[test]
    fn sin_espacios() {
        assert_eq!(tokens("f(a,b)"), ["f", "(", "a", ",", "b", ")"]);
    }

    #[test]
    fn operadores_de_dos_simbolos() {
        assert_eq!(
            tokens("si n >= 10 -> fin"),
            ["si", "n", ">=", "10", "->", "fin"]
        );
        assert_eq!(tokens("a==b!=c<=d"), ["a", "==", "b", "!=", "c", "<=", "d"]);
    }

    #[test]
    fn simbolos_que_no_forman_pareja() {
        assert_eq!(tokens("a < b"), ["a", "<", "b"]);
        assert_eq!(tokens("x=-1"), ["x", "=", "-", "1"]);
        assert_eq!(tokens("!listo"), ["!", "listo"]);
    }

    #[test]
    fn guion_bajo_dentro_de_una_palabra() {
        assert_eq!(tokens("max_total=x_1"), ["max_total", "=", "x_1"]);
    }

    #[test]
    fn letras_y_simbolos_de_varios_bytes() {
        assert_eq!(tokens("¿año == 2026?"), ["¿", "año", "==", "2026", "?"]);
        assert_eq!(tokens("ñandú—veloz"), ["ñandú", "—", "veloz"]);
    }

    #[test]
    fn tabuladores_y_saltos_de_linea() {
        assert_eq!(tokens("  hola\t mundo \n"), ["hola", "mundo"]);
    }

    #[test]
    fn texto_sin_tokens() {
        assert_eq!(tokens(""), Vec::<&str>::new());
        assert_eq!(tokens(" \t\n "), Vec::<&str>::new());
    }

    #[test]
    fn siguiente_deja_el_resto_tal_cual() {
        assert_eq!(siguiente_token("  sea x"), ("sea", " x"));
        assert_eq!(siguiente_token("<=1"), ("<=", "1"));
        assert_eq!(siguiente_token("¿y?"), ("¿", "y?"));
    }

    #[test]
    fn siguiente_sin_nada_que_leer() {
        assert_eq!(siguiente_token(""), ("", ""));
        assert_eq!(siguiente_token("   "), ("", ""));
    }

    #[test]
    fn el_resto_empieza_justo_despues_del_token() {
        let texto = "  total += 3";
        let (token, resto) = siguiente_token(texto);
        assert_eq!(token, "total");
        assert_eq!(posicion(texto, resto), 7);
    }

    #[test]
    fn un_programa_de_dos_lineas() {
        let programa = "sea total = precio * 3;\nsi total >= 100 -> rebaja(total);";
        assert_eq!(
            tokens(programa),
            [
                "sea", "total", "=", "precio", "*", "3", ";", "si", "total", ">=", "100", "->",
                "rebaja", "(", "total", ")", ";",
            ]
        );
    }

    #[test]
    fn los_tokens_son_trozos_del_texto_en_orden() {
        let texto = String::from("¿cuánto = a_1 + b2 -> c?");
        let lista = tokens(&texto);
        assert_eq!(lista.len(), 9);
        let mut anterior = 0;
        for token in lista {
            assert!(es_trozo_de(&texto, token));
            let aqui = posicion(&texto, token);
            assert!(aqui >= anterior);
            anterior = aqui + token.len();
        }
    }

    #[test]
    fn un_texto_largo() {
        let texto = "suma += x_1;\n".repeat(2000);
        let lista = tokens(&texto);
        assert_eq!(lista.len(), 10_000);
        assert_eq!(lista[..5], ["suma", "+", "=", "x_1", ";"]);
        for token in lista {
            assert!(es_trozo_de(&texto, token));
        }
    }
}
