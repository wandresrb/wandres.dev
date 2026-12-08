use practice::{Documento, Linea, buscar, documentos, palabras};

const CORPUS: &str = "# Rust
Rust revisa los préstamos al compilar.
Un &str es un trozo prestado de un texto.

# Python
Python corre el programa línea por línea.
Rust y Python se llaman entre sí con PyO3.
# C++
En C++ el que reserva memoria la libera.
";

fn es_trozo_de(texto: &str, trozo: &str) -> bool {
    let desde = texto.as_ptr() as usize;
    let donde = trozo.as_ptr() as usize;
    donde >= desde && donde + trozo.len() <= desde + texto.len()
}

fn linea<'a>(documento: &'a str, numero: usize, texto: &'a str) -> Linea<'a> {
    Linea {
        documento,
        numero,
        texto,
    }
}

mod rust_slices {
    use super::*;

    #[test]
    fn palabras_sin_signos() {
        assert_eq!(
            palabras("Rust revisa los préstamos al compilar."),
            ["Rust", "revisa", "los", "préstamos", "al", "compilar"]
        );
    }

    #[test]
    fn los_signos_separan() {
        assert_eq!(palabras("¿Rust,Python?"), ["Rust", "Python"]);
        assert_eq!(palabras("C++ y C#"), ["C", "y", "C"]);
        assert_eq!(palabras("teórico-práctico"), ["teórico", "práctico"]);
    }

    #[test]
    fn letras_y_digitos_juntos() {
        assert_eq!(palabras("PyO3 en 2026"), ["PyO3", "en", "2026"]);
    }

    #[test]
    fn palabras_de_un_texto_sin_palabras() {
        assert_eq!(palabras(""), Vec::<&str>::new());
        assert_eq!(palabras(" ¡¿...?! "), Vec::<&str>::new());
    }

    #[test]
    fn la_ultima_palabra_sin_signo() {
        assert_eq!(palabras("hasta el año"), ["hasta", "el", "año"]);
    }

    #[test]
    fn las_palabras_son_trozos_del_texto() {
        let texto = String::from("ñandú, cigüeña y más");
        for palabra in palabras(&texto) {
            assert!(es_trozo_de(&texto, palabra));
        }
    }
}

mod rust_structs_con_referencias {
    use super::*;

    #[test]
    fn tres_documentos() {
        let docs = documentos(CORPUS);
        let titulos: Vec<&str> = docs.iter().map(|d| d.titulo).collect();
        assert_eq!(titulos, ["Rust", "Python", "C++"]);
    }

    #[test]
    fn el_cuerpo_va_hasta_el_siguiente_titulo() {
        let docs = documentos(CORPUS);
        assert_eq!(
            docs[0].cuerpo,
            "Rust revisa los préstamos al compilar.\nUn &str es un trozo prestado de un texto.\n\n"
        );
        assert_eq!(docs[2].cuerpo, "En C++ el que reserva memoria la libera.\n");
    }

    #[test]
    fn titulos_con_espacios_y_retornos() {
        let docs = documentos("#   Notas de clase  \r\nuna línea\r\n");
        assert_eq!(
            docs,
            [Documento {
                titulo: "Notas de clase",
                cuerpo: "una línea\r\n",
            }]
        );
    }

    #[test]
    fn un_titulo_al_final_sin_cuerpo() {
        let docs = documentos("# Uno\nalgo\n# Dos");
        assert_eq!(docs.len(), 2);
        assert_eq!(docs[1].titulo, "Dos");
        assert_eq!(docs[1].cuerpo, "");
    }

    #[test]
    fn lo_de_antes_del_primer_titulo_se_ignora() {
        let docs = documentos("sin título\n# Uno\nalgo\n");
        assert_eq!(docs.len(), 1);
        assert_eq!(docs[0].cuerpo, "algo\n");
        assert_eq!(documentos("solo texto\nsin títulos\n"), []);
    }

    #[test]
    fn titulo_y_cuerpo_son_trozos_del_corpus() {
        let corpus = String::from(CORPUS);
        for doc in documentos(&corpus) {
            assert!(es_trozo_de(&corpus, doc.titulo));
            assert!(es_trozo_de(&corpus, doc.cuerpo));
        }
    }

    #[test]
    fn lineas_de_un_documento() {
        let docs = documentos(CORPUS);
        assert_eq!(
            docs[1].lineas_con("Rust"),
            [linea(
                "Python",
                2,
                "Rust y Python se llaman entre sí con PyO3."
            )]
        );
    }

    #[test]
    fn la_palabra_tiene_que_estar_entera() {
        let docs = documentos(CORPUS);
        assert_eq!(docs[0].lineas_con("compila"), []);
        assert_eq!(docs[0].lineas_con("compilar").len(), 1);
        assert_eq!(docs[0].lineas_con("rust"), []);
    }
}

mod rust_elision_de_vidas {
    use super::*;

    fn lineas_del_primero<'a>(corpus: &'a str, palabra: &str) -> Vec<Linea<'a>> {
        let docs = documentos(corpus);
        docs[0].lineas_con(palabra)
    }

    #[test]
    fn las_lineas_sobreviven_a_los_documentos() {
        let lineas = lineas_del_primero(CORPUS, "trozo");
        assert_eq!(
            lineas,
            [linea(
                "Rust",
                2,
                "Un &str es un trozo prestado de un texto."
            )]
        );
    }

    #[test]
    fn la_linea_apunta_al_corpus() {
        let corpus = String::from(CORPUS);
        let lineas = lineas_del_primero(&corpus, "Rust");
        assert!(es_trozo_de(&corpus, lineas[0].texto));
        assert!(es_trozo_de(&corpus, lineas[0].documento));
    }
}

mod rust_anotar_vidas {
    use super::*;

    #[test]
    fn buscar_en_todos_los_documentos() {
        assert_eq!(
            buscar(CORPUS, "Rust"),
            [
                linea("Rust", 1, "Rust revisa los préstamos al compilar."),
                linea("Python", 2, "Rust y Python se llaman entre sí con PyO3."),
            ]
        );
    }

    #[test]
    fn buscar_en_el_ultimo_documento() {
        assert_eq!(
            buscar(CORPUS, "memoria"),
            [linea("C++", 1, "En C++ el que reserva memoria la libera.")]
        );
    }

    #[test]
    fn buscar_lo_que_no_esta() {
        assert_eq!(buscar(CORPUS, "Java"), []);
    }

    #[test]
    fn la_palabra_puede_morir_antes() {
        let corpus = String::from(CORPUS);
        let lineas = {
            let palabra = String::from("Python");
            buscar(&corpus, &palabra)
        };
        assert_eq!(lineas.len(), 2);
        assert_eq!(lineas[1].documento, "Python");
        assert_eq!(lineas[1].numero, 2);
    }
}
