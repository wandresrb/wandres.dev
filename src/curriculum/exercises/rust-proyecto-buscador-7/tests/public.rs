use std::sync::Arc;
use std::thread;

use practice::Buscador;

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

fn construir() -> Buscador {
    let corpus = String::from(CORPUS);
    match Buscador::desde_corpus(&corpus) {
        Ok(buscador) => buscador,
        Err(error) => panic!("el corpus de ejemplo está bien escrito, pero dio: {error}"),
    }
}

fn resumen(buscador: &Buscador, consulta: &str) -> Vec<(String, usize)> {
    buscador
        .buscar(consulta)
        .iter()
        .map(|r| (r.titulo().to_string(), r.puntaje()))
        .collect()
}

fn par(titulo: &str, puntaje: usize) -> (String, usize) {
    (titulo.to_string(), puntaje)
}

fn se_comparte<T: Send + Sync + 'static>(_: &T) {}

mod rust_proyecto_api_publica {
    use super::*;

    #[test]
    fn se_construye_desde_un_corpus() {
        assert_eq!(construir().documentos(), 4);
    }

    #[test]
    fn busca_y_ordena() {
        let buscador = construir();
        assert_eq!(
            resumen(&buscador, "rust"),
            [par("Rust", 3), par("Go", 1), par("Python", 1)]
        );
        assert_eq!(resumen(&buscador, "Memoria RUST"), [par("Go", 2)]);
        assert_eq!(resumen(&buscador, "java"), []);
    }

    #[test]
    fn vive_mas_que_el_texto() {
        let buscador = construir();
        let otro = {
            let texto = String::from("# Notas\nrust otra vez\n");
            Buscador::desde_corpus(&texto).ok()
        };
        assert_eq!(resumen(&buscador, "copia"), [par("Rust", 1)]);
        assert_eq!(otro.map(|b| b.documentos()), Some(1));
    }

    #[test]
    fn se_comparte_entre_hilos() {
        let buscador = Arc::new(construir());
        se_comparte(&buscador);
        let hilos: Vec<_> = ["rust", "python", "memoria", "go"]
            .into_iter()
            .map(|consulta| {
                let buscador = Arc::clone(&buscador);
                thread::spawn(move || resumen(&buscador, consulta).len())
            })
            .collect();
        let cuantos: Vec<usize> = hilos.into_iter().map(|h| h.join().unwrap()).collect();
        assert_eq!(cuantos, [3, 1, 2, 1]);
    }

    #[test]
    fn un_corpus_mal_escrito_no_da_buscador() {
        assert!(Buscador::desde_corpus("# A\nuno\n#\n").is_err());
        assert!(Buscador::desde_corpus("texto suelto\n# A\n").is_err());
        assert!(Buscador::desde_corpus("# A\n# B\n# A\n").is_err());
        assert!(Buscador::desde_corpus("").is_ok());
    }
}

mod rust_traits {
    use super::*;

    fn el_error(corpus: &str) -> String {
        match Buscador::desde_corpus(corpus) {
            Ok(_) => panic!("{corpus:?} tenía que dar un error"),
            Err(error) => error.to_string(),
        }
    }

    #[test]
    fn el_error_dice_la_linea() {
        let mensaje = el_error("# A\nuno\n#\n");
        assert!(mensaje.contains('3'), "{mensaje:?}");
        let mensaje = el_error("\n\ntexto suelto\n# A\n");
        assert!(mensaje.contains('3'), "{mensaje:?}");
    }

    #[test]
    fn el_error_dice_el_titulo_repetido() {
        let mensaje = el_error("# Uno\n# Dos\n# Tres\n# Dos\n");
        assert!(mensaje.contains("Dos"), "{mensaje:?}");
        assert!(mensaje.contains('4'), "{mensaje:?}");
    }

    #[test]
    fn el_error_es_un_error_de_std() {
        fn abrir(corpus: &str) -> Result<usize, Box<dyn std::error::Error>> {
            let buscador = Buscador::desde_corpus(corpus)?;
            Ok(buscador.documentos())
        }
        assert_eq!(abrir(CORPUS).ok(), Some(4));
        let error = abrir("# A\n#\n").unwrap_err();
        assert!(error.to_string().contains('2'), "{error}");
    }
}
