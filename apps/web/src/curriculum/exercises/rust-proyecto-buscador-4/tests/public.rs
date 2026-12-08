use practice::{Indice, Resultado};

const CORPUS: &str = "# Rust
Rust revisa los préstamos al compilar.
En Rust un &str es un trozo prestado; rust no copia.

# Python
Python corre el programa línea por línea.
Rust y Python se llaman entre sí.
# C++
En C++ el que reserva memoria la libera.
# Go
Go tiene recolector de basura.
Rust no lo tiene: libera la memoria al salir del bloque.
";

fn titulos<'a>(resultados: &[Resultado<'a>]) -> Vec<&'a str> {
    resultados.iter().map(|r| r.titulo).collect()
}

fn corpus_grande() -> String {
    let mut corpus = String::new();
    for i in 0..3000 {
        corpus.push_str(&format!("# Doc {i:04}\n"));
        corpus.push_str("el buscador lee el texto una sola vez\n");
        if i % 3 == 0 {
            corpus.push_str("tres veces tres\n");
        }
        if i % 5 == 0 {
            corpus.push_str("cinco\n");
        }
    }
    corpus
}

mod rust_vec_y_hashmap {
    use super::*;

    #[test]
    fn apariciones_en_orden() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(indice.apariciones("memoria"), [(2, 1), (3, 2)]);
    }

    #[test]
    fn sin_distinguir_mayusculas() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(
            indice.apariciones("rust"),
            [(0, 1), (0, 2), (0, 2), (1, 2), (3, 2)]
        );
        assert_eq!(indice.apariciones("RUST"), indice.apariciones("rust"));
    }

    #[test]
    fn una_por_cada_vez_en_la_linea() {
        let indice = Indice::nuevo("# A\nuno dos uno\nuno\n");
        assert_eq!(indice.apariciones("uno"), [(0, 1), (0, 1), (0, 2)]);
    }

    #[test]
    fn apariciones_de_lo_que_no_esta() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(indice.apariciones("java"), []);
        assert_eq!(indice.apariciones(""), []);
    }

    #[test]
    fn el_vocabulario_cuenta_palabras_distintas() {
        assert_eq!(Indice::nuevo("# A\nRust rust RUST\n").vocabulario(), 1);
        assert_eq!(
            Indice::nuevo("# A\nuno dos\n# B\ndos tres\n").vocabulario(),
            3
        );
        assert_eq!(Indice::nuevo("").vocabulario(), 0);
    }

    #[test]
    fn los_titulos_no_se_indexan() {
        let indice = Indice::nuevo("# Rust\nnada más\n");
        assert_eq!(indice.apariciones("rust"), []);
    }
}

mod rust_proyecto_indice_invertido {
    use super::*;

    #[test]
    fn cuenta_los_documentos() {
        assert_eq!(Indice::nuevo(CORPUS).documentos(), 4);
        assert_eq!(Indice::nuevo("sin títulos").documentos(), 0);
    }

    #[test]
    fn una_palabra() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(
            indice.buscar("python"),
            [Resultado {
                titulo: "Python",
                puntaje: 2,
            }]
        );
    }

    #[test]
    fn el_puntaje_suma_las_apariciones() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(
            indice.buscar("rust"),
            [
                Resultado {
                    titulo: "Rust",
                    puntaje: 3,
                },
                Resultado {
                    titulo: "Go",
                    puntaje: 1,
                },
                Resultado {
                    titulo: "Python",
                    puntaje: 1,
                },
            ]
        );
    }

    #[test]
    fn todas_las_palabras_de_la_consulta() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(titulos(&indice.buscar("rust memoria")), ["Go"]);
        assert_eq!(
            indice.buscar("Rust, Python"),
            [Resultado {
                titulo: "Python",
                puntaje: 3,
            }]
        );
        assert_eq!(indice.buscar("rust java"), []);
    }

    #[test]
    fn una_palabra_repetida_en_la_consulta_cuenta_una_vez() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(indice.buscar("python python"), indice.buscar("python"));
    }

    #[test]
    fn una_consulta_sin_palabras() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(indice.buscar(""), []);
        assert_eq!(indice.buscar("¿?"), []);
    }

    #[test]
    fn un_corpus_grande() {
        let corpus = corpus_grande();
        let indice = Indice::nuevo(&corpus);
        assert_eq!(indice.documentos(), 3000);
        assert_eq!(indice.buscar("buscador").len(), 3000);
        assert_eq!(indice.buscar("tres").len(), 1000);
        let ambas = indice.buscar("tres cinco");
        assert_eq!(ambas.len(), 200);
        assert_eq!(
            ambas[0],
            Resultado {
                titulo: "Doc 0000",
                puntaje: 3
            }
        );
        assert_eq!(ambas[199].titulo, "Doc 2985");
        for _ in 0..200 {
            assert_eq!(indice.buscar("cinco el").len(), 600);
        }
    }
}

mod rust_closures_y_capturas {
    use super::*;

    #[test]
    fn de_mas_a_menos() {
        let indice = Indice::nuevo("# A\nx\n# B\nx x x\n# C\nx x\n");
        assert_eq!(titulos(&indice.buscar("x")), ["B", "C", "A"]);
    }

    #[test]
    fn los_empates_en_orden_alfabetico() {
        let indice = Indice::nuevo("# Zeta\nx\n# Beta\nx\n# Alfa\nx x\n# Gamma\nx\n");
        assert_eq!(
            titulos(&indice.buscar("x")),
            ["Alfa", "Beta", "Gamma", "Zeta"]
        );
    }

    #[test]
    fn empates_entre_varias_palabras() {
        let indice = Indice::nuevo(CORPUS);
        assert_eq!(titulos(&indice.buscar("la")), ["C++", "Go"]);
    }
}
