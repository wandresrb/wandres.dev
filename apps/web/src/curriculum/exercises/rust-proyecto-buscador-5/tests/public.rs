use practice::Indice;

const PRIMERA: &str = "# Rust
Rust revisa los préstamos al compilar.
En Rust un &str es un trozo prestado; rust no copia.
# Python
Python corre el programa línea por línea.
Rust y Python se llaman entre sí.
";

const SEGUNDA: &str = "# C++
En C++ el que reserva memoria la libera.
# Go
Go tiene recolector de basura.
Rust no lo tiene: libera la memoria al salir del bloque.
# Zig
Zig pide el asignador de memoria como argumento.
";

const PALABRAS: [&str; 8] = [
    "rust", "memoria", "la", "python", "zig", "de", "libera", "java",
];

const CONSULTAS: [&str; 6] = [
    "rust",
    "memoria",
    "rust memoria",
    "la",
    "de la",
    "python rust",
];

fn corpus_grande() -> String {
    let mut corpus = String::new();
    for i in 0..2000 {
        corpus.push_str(&format!("# Doc {i:04}\n"));
        corpus.push_str(&format!("documento {i} de dos mil\n"));
        corpus.push_str(if i % 2 == 0 { "par\n" } else { "impar\n" });
        if i % 7 == 0 {
            corpus.push_str("siete y par otra vez par\n");
        }
    }
    corpus
}

fn iguales(obtenido: &Indice, esperado: &Indice, palabras: &[&str], consultas: &[&str]) {
    assert_eq!(obtenido.documentos(), esperado.documentos());
    assert_eq!(obtenido.vocabulario(), esperado.vocabulario());
    for palabra in palabras {
        assert_eq!(
            obtenido.apariciones(palabra),
            esperado.apariciones(palabra),
            "apariciones de {palabra:?}"
        );
    }
    for consulta in consultas {
        assert_eq!(
            obtenido.buscar(consulta),
            esperado.buscar(consulta),
            "buscar {consulta:?}"
        );
    }
}

mod rust_proyecto_indice_invertido {
    use super::*;

    #[test]
    fn juntar_suma_los_documentos() {
        let mut indice = Indice::nuevo(PRIMERA);
        indice.juntar(Indice::nuevo(SEGUNDA));
        assert_eq!(indice.documentos(), 5);
    }

    #[test]
    fn juntar_corre_los_numeros_de_documento() {
        let mut indice = Indice::nuevo(PRIMERA);
        indice.juntar(Indice::nuevo(SEGUNDA));
        assert_eq!(indice.apariciones("memoria"), [(2, 1), (3, 2), (4, 1)]);
        assert_eq!(
            indice.apariciones("rust"),
            [(0, 1), (0, 2), (0, 2), (1, 2), (3, 2)]
        );
    }

    #[test]
    fn juntar_es_como_indexar_todo_junto() {
        let mut indice = Indice::nuevo(PRIMERA);
        indice.juntar(Indice::nuevo(SEGUNDA));
        let todo = format!("{PRIMERA}{SEGUNDA}");
        iguales(&indice, &Indice::nuevo(&todo), &PALABRAS, &CONSULTAS);
    }

    #[test]
    fn juntar_con_un_indice_vacio() {
        let mut indice = Indice::nuevo(PRIMERA);
        indice.juntar(Indice::nuevo(""));
        iguales(&indice, &Indice::nuevo(PRIMERA), &PALABRAS, &CONSULTAS);
        let mut vacio = Indice::nuevo("");
        vacio.juntar(Indice::nuevo(SEGUNDA));
        iguales(&vacio, &Indice::nuevo(SEGUNDA), &PALABRAS, &CONSULTAS);
    }

    #[test]
    fn juntar_tres_veces() {
        let mut indice = Indice::nuevo("# A\nuno\n");
        indice.juntar(Indice::nuevo("# B\ndos uno\n"));
        indice.juntar(Indice::nuevo("# C\nuno\nuno\n"));
        assert_eq!(indice.apariciones("uno"), [(0, 1), (1, 1), (2, 1), (2, 2)]);
    }
}

mod rust_hilos_y_send_sync {
    use super::*;

    #[test]
    fn un_hilo() {
        let todo = format!("{PRIMERA}{SEGUNDA}");
        iguales(
            &Indice::en_paralelo(&todo, 1),
            &Indice::nuevo(&todo),
            &PALABRAS,
            &CONSULTAS,
        );
    }

    #[test]
    fn varios_hilos() {
        let todo = format!("{PRIMERA}{SEGUNDA}");
        for hilos in [2, 3, 4] {
            iguales(
                &Indice::en_paralelo(&todo, hilos),
                &Indice::nuevo(&todo),
                &PALABRAS,
                &CONSULTAS,
            );
        }
    }

    #[test]
    fn mas_hilos_que_documentos() {
        let todo = format!("{PRIMERA}{SEGUNDA}");
        iguales(
            &Indice::en_paralelo(&todo, 16),
            &Indice::nuevo(&todo),
            &PALABRAS,
            &CONSULTAS,
        );
    }

    #[test]
    fn cero_hilos_es_uno() {
        iguales(
            &Indice::en_paralelo(SEGUNDA, 0),
            &Indice::nuevo(SEGUNDA),
            &PALABRAS,
            &CONSULTAS,
        );
    }

    #[test]
    fn un_corpus_sin_documentos() {
        let indice = Indice::en_paralelo("", 4);
        assert_eq!(indice.documentos(), 0);
        assert_eq!(indice.buscar("rust"), []);
    }

    #[test]
    fn un_corpus_grande() {
        let corpus = corpus_grande();
        let palabras = ["par", "impar", "siete", "documento", "1999", "0"];
        let consultas = ["par", "siete par", "documento mil", "1234", "impar siete"];
        let esperado = Indice::nuevo(&corpus);
        for hilos in [2, 3, 8] {
            iguales(
                &Indice::en_paralelo(&corpus, hilos),
                &esperado,
                &palabras,
                &consultas,
            );
        }
    }
}
