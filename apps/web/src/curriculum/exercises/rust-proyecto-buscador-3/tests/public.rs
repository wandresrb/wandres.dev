use practice::{
    Error, ErrorDeCorpus, ErrorDeUso, Modo, Opciones, ejecutar, leer_corpus, leer_opciones,
};

const CORPUS: &str = "# Rust
Rust revisa los préstamos al compilar.
En rust, un &str es un trozo prestado.

# Python
Python corre el programa línea por línea.
Rust y Python se llaman entre sí.
# C++
En C++ el que reserva memoria la libera.
";

fn opciones(modo: Modo, ignorar_mayusculas: bool, palabra: &str) -> Opciones {
    Opciones {
        modo,
        ignorar_mayusculas,
        palabra: palabra.to_string(),
    }
}

mod rust_proyecto_ordenes_y_errores {
    use super::*;

    #[test]
    fn solo_la_palabra() {
        assert_eq!(
            leer_opciones(&["rust"]),
            Ok(opciones(Modo::Lineas, false, "rust"))
        );
    }

    #[test]
    fn opciones_antes_y_despues() {
        assert_eq!(
            leer_opciones(&["-c", "rust", "-i"]),
            Ok(opciones(Modo::Contar, true, "rust"))
        );
        assert_eq!(
            leer_opciones(&["-i", "-l", "memoria"]),
            Ok(opciones(Modo::Documentos, true, "memoria"))
        );
    }

    #[test]
    fn la_misma_opcion_dos_veces() {
        assert_eq!(
            leer_opciones(&["-c", "-c", "rust"]),
            Ok(opciones(Modo::Contar, false, "rust"))
        );
    }

    #[test]
    fn una_opcion_desconocida() {
        assert_eq!(
            leer_opciones(&["-x", "rust"]),
            Err(ErrorDeUso::OpcionDesconocida(String::from("-x")))
        );
        assert_eq!(
            leer_opciones(&["rust", "--contar"]),
            Err(ErrorDeUso::OpcionDesconocida(String::from("--contar")))
        );
    }

    #[test]
    fn dos_modos_a_la_vez() {
        assert_eq!(
            leer_opciones(&["-c", "rust", "-l"]),
            Err(ErrorDeUso::DosModos)
        );
    }

    #[test]
    fn sobra_una_palabra() {
        assert_eq!(
            leer_opciones(&["rust", "python"]),
            Err(ErrorDeUso::SobraUnaPalabra(String::from("python")))
        );
    }

    #[test]
    fn falta_la_palabra() {
        assert_eq!(leer_opciones(&[]), Err(ErrorDeUso::FaltaLaPalabra));
        assert_eq!(
            leer_opciones(&["-c", "-i"]),
            Err(ErrorDeUso::FaltaLaPalabra)
        );
    }

    #[test]
    fn el_primer_error_de_los_argumentos() {
        assert_eq!(
            leer_opciones(&["a", "b", "-x"]),
            Err(ErrorDeUso::SobraUnaPalabra(String::from("b")))
        );
        assert_eq!(
            leer_opciones(&["-x", "-c", "-l"]),
            Err(ErrorDeUso::OpcionDesconocida(String::from("-x")))
        );
    }

    #[test]
    fn un_corpus_bien_escrito() {
        let docs = leer_corpus(CORPUS).unwrap();
        assert_eq!(docs.len(), 3);
        assert_eq!(docs[2].titulo, "C++");
        assert_eq!(leer_corpus("\n  \n# Uno\nalgo").unwrap().len(), 1);
    }

    #[test]
    fn texto_antes_del_primer_titulo() {
        assert_eq!(
            leer_corpus("\nsuelto\n# Uno\nalgo\n"),
            Err(ErrorDeCorpus::TextoSinTitulo { linea: 2 })
        );
    }

    #[test]
    fn un_titulo_vacio() {
        assert_eq!(
            leer_corpus("# Uno\nalgo\n#   \nmás\n"),
            Err(ErrorDeCorpus::TituloVacio { linea: 3 })
        );
    }

    #[test]
    fn un_titulo_repetido() {
        assert_eq!(
            leer_corpus("# Uno\nalgo\n# Dos\n#  Uno \n"),
            Err(ErrorDeCorpus::TituloRepetido {
                linea: 4,
                titulo: String::from("Uno"),
            })
        );
    }

    #[test]
    fn mostrar_las_lineas() {
        assert_eq!(
            ejecutar(&["Python"], CORPUS),
            Ok(String::from(
                "Python:1: Python corre el programa línea por línea.\nPython:2: Rust y Python se llaman entre sí.\n"
            ))
        );
    }

    #[test]
    fn sin_distinguir_mayusculas() {
        assert_eq!(
            ejecutar(&["-i", "RUST"], CORPUS),
            Ok(String::from(
                "Rust:1: Rust revisa los préstamos al compilar.\nRust:2: En rust, un &str es un trozo prestado.\nPython:2: Rust y Python se llaman entre sí.\n"
            ))
        );
    }

    #[test]
    fn contar_lineas() {
        assert_eq!(ejecutar(&["-c", "Rust"], CORPUS), Ok(String::from("2\n")));
        assert_eq!(
            ejecutar(&["-c", "-i", "rust"], CORPUS),
            Ok(String::from("3\n"))
        );
        assert_eq!(ejecutar(&["-c", "Java"], CORPUS), Ok(String::from("0\n")));
    }

    #[test]
    fn contar_una_vez_por_linea() {
        assert_eq!(
            ejecutar(&["-c", "uno"], "# Doc\nuno uno uno\nuno\n"),
            Ok(String::from("2\n"))
        );
    }

    #[test]
    fn los_documentos_una_vez_cada_uno() {
        assert_eq!(
            ejecutar(&["-l", "-i", "rust"], CORPUS),
            Ok(String::from("Rust\nPython\n"))
        );
    }

    #[test]
    fn sin_resultados() {
        assert_eq!(ejecutar(&["Java"], CORPUS), Ok(String::new()));
        assert_eq!(ejecutar(&["-l", "Java"], CORPUS), Ok(String::new()));
    }
}

mod rust_operador_interrogacion {
    use super::*;

    #[test]
    fn el_error_de_uso_sube() {
        assert_eq!(
            ejecutar(&["-c", "-l", "rust"], CORPUS),
            Err(Error::Uso(ErrorDeUso::DosModos))
        );
    }

    #[test]
    fn el_error_del_corpus_sube() {
        assert_eq!(
            ejecutar(&["rust"], "# A\nuno\n#\n"),
            Err(Error::Corpus(ErrorDeCorpus::TituloVacio { linea: 3 }))
        );
    }

    #[test]
    fn primero_los_argumentos() {
        assert_eq!(
            ejecutar(&[], "texto suelto\n"),
            Err(Error::Uso(ErrorDeUso::FaltaLaPalabra))
        );
    }

    #[test]
    fn el_primer_error_del_corpus() {
        assert_eq!(
            leer_corpus("# A\n# A\n#\n"),
            Err(ErrorDeCorpus::TituloRepetido {
                linea: 2,
                titulo: String::from("A"),
            })
        );
        assert_eq!(
            ejecutar(&["x"], "# A\n#\n# A\n"),
            Err(Error::Corpus(ErrorDeCorpus::TituloVacio { linea: 2 }))
        );
    }
}
