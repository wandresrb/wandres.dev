// concepto: metodo-del-potencial
// error: potencial-no-empieza-en-cero

pub struct Etiquetas {
    etiqueta: Vec<usize>,
    miembros: Vec<Vec<usize>>,
}

impl Etiquetas {
    pub fn nuevo(n: usize) -> Self {
        Self { etiqueta: (0..n).collect(), miembros: (0..n).map(|i| vec![i]).collect() }
    }

    pub fn unir(&mut self, a: usize, b: usize) -> u64 {
        let (mut grande, mut chico) = (self.etiqueta[a], self.etiqueta[b]);
        if grande == chico {
            return 0;
        }
        if self.miembros[chico].len() > self.miembros[grande].len() {
            std::mem::swap(&mut grande, &mut chico);
        }
        let mudanza = std::mem::take(&mut self.miembros[chico]);
        for &x in &mudanza {
            self.etiqueta[x] = grande;
        }
        let reescritas = mudanza.len() as u64;
        self.miembros[grande].extend(mudanza);
        reescritas
    }

    pub fn juntos(&self, a: usize, b: usize) -> bool {
        self.etiqueta[a] == self.etiqueta[b]
    }

    pub fn potencial(&self) -> f64 {
        let n = self.etiqueta.len() as f64;
        self.miembros
            .iter()
            .map(|m| if m.is_empty() { 0.0 } else { (n / m.len() as f64).log2() })
            .sum()
    }
}
