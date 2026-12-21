mod texto {
    pub fn palabras(linea: &str) -> Vec<String> {
        linea.split_whitespace().map(normalizar).collect()
    }

    fn normalizar(palabra: &str) -> String {
        palabra
            .trim_matches(|c: char| !c.is_alphanumeric())
            .to_lowercase()
    }
}

pub mod indice {
    use crate::texto;

    pub struct Indice {
        lineas: Vec<Vec<String>>,
    }

    impl Indice {
        pub fn nuevo() -> Indice {
            Indice { lineas: Vec::new() }
        }

        pub fn agregar(&mut self, linea: &str) {
            self.lineas.push(texto::palabras(linea));
        }

        pub fn buscar(&self, palabra: &str) -> Vec<usize> {
            let palabra = palabra.to_lowercase();
            let mut encontradas = Vec::new();
            for (i, linea) in self.lineas.iter().enumerate() {
                if linea.contains(&palabra) {
                    encontradas.push(i + 1);
                }
            }
            encontradas
        }
    }
}

pub use indice::Indice;
