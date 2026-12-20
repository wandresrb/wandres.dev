use practice::{Archivo, Conteo, contar_en_paralelo, palabras};
use std::collections::HashMap;

fn archivo(nombre: &str, texto: &str) -> Archivo {
    Archivo {
        nombre: nombre.to_string(),
        texto: texto.to_string(),
    }
}

fn de_a_uno(archivos: &[(&str, &str)]) -> Conteo {
    let mut por_archivo = Vec::new();
    let mut frecuencias = HashMap::new();
    for (nombre, texto) in archivos {
        let lista = palabras(texto);
        por_archivo.push((nombre.to_string(), lista.len()));
        for p in lista {
            *frecuencias.entry(p).or_insert(0) += 1;
        }
    }
    Conteo {
        por_archivo,
        frecuencias,
    }
}

fn en_paralelo(archivos: &[(&str, &str)], hilos: usize) -> Conteo {
    contar_en_paralelo(
        archivos.iter().map(|(n, t)| archivo(n, t)).collect(),
        hilos,
    )
}

fn biblioteca(cuantos: usize) -> Vec<(String, String)> {
    let vocabulario = ["el", "río", "suena", "piedras", "lleva", "agua", "Él", "Río"];
    (0..cuantos)
        .map(|i| {
            let texto: Vec<&str> = (0..(i * 7) % 40 + 1)
                .map(|j| vocabulario[(i + j * 3) % vocabulario.len()])
                .collect();
            (format!("libro-{i}.txt"), texto.join(", "))
        })
        .collect()
}

fn como_pares(v: &[(String, String)]) -> Vec<(&str, &str)> {
    v.iter().map(|(n, t)| (n.as_str(), t.as_str())).collect()
}

mod rust_hilos_y_send_sync {
    use super::*;

    #[test]
    fn un_archivo() {
        let archivos = [("a.txt", "El río suena; el río lleva agua.")];
        assert_eq!(en_paralelo(&archivos, 2), de_a_uno(&archivos));
    }

    #[test]
    fn sin_archivos() {
        assert_eq!(en_paralelo(&[], 3), de_a_uno(&[]));
    }

    #[test]
    fn un_solo_hilo() {
        let archivos = [("a.txt", "uno dos"), ("b.txt", "tres"), ("c.txt", "")];
        assert_eq!(en_paralelo(&archivos, 1), de_a_uno(&archivos));
    }

    #[test]
    fn mas_hilos_que_archivos() {
        let archivos = [("a.txt", "uno dos"), ("b.txt", "dos tres")];
        assert_eq!(en_paralelo(&archivos, 8), de_a_uno(&archivos));
    }

    #[test]
    fn igual_que_contar_de_a_uno() {
        let libros = biblioteca(40);
        let archivos = como_pares(&libros);
        assert_eq!(en_paralelo(&archivos, 4), de_a_uno(&archivos));
    }
}

mod rust_arc_mutex {
    use super::*;

    #[test]
    fn cada_archivo_se_cuenta_una_vez() {
        let archivos = [
            ("a.txt", "sol"),
            ("b.txt", "sol luna"),
            ("c.txt", "luna"),
            ("d.txt", "mar"),
            ("e.txt", "sol"),
            ("f.txt", "mar mar"),
        ];
        assert_eq!(en_paralelo(&archivos, 3), de_a_uno(&archivos));
    }

    #[test]
    fn ninguna_suma_se_pierde() {
        let texto = "la ".repeat(20_000);
        let archivos: Vec<(&str, &str)> = (0..8).map(|_| ("la.txt", texto.as_str())).collect();
        let conteo = en_paralelo(&archivos, 4);
        assert_eq!(conteo.frecuencias.get("la"), Some(&160_000));
    }
}

mod rust_canales {
    use super::*;

    #[test]
    fn por_archivo_en_el_orden_de_entrada() {
        let grande = "palabra ".repeat(300_000);
        let archivos = [
            ("grande.txt", grande.as_str()),
            ("b.txt", "una"),
            ("c.txt", "dos palabras"),
            ("d.txt", "y tres más"),
        ];
        let nombres: Vec<String> = en_paralelo(&archivos, 4)
            .por_archivo
            .into_iter()
            .map(|(n, _)| n)
            .collect();
        assert_eq!(nombres, ["grande.txt", "b.txt", "c.txt", "d.txt"]);
    }

    #[test]
    fn nombres_repetidos_se_quedan_en_su_lugar() {
        let archivos = [
            ("notas.txt", "una"),
            ("otro.txt", "una dos"),
            ("notas.txt", "una dos tres"),
        ];
        assert_eq!(
            en_paralelo(&archivos, 3).por_archivo,
            de_a_uno(&archivos).por_archivo
        );
    }
}
