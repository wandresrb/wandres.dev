struct Fragmentador { texto: String, pos: usize }

impl Presta for Fragmentador {
    type Item<'a> = &'a str where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>> {
        if self.pos >= self.texto.len() { return None; }
        let resto = &self.texto[self.pos..];
        let fin = resto.find(' ').map(|i| self.pos + i).unwrap_or(self.texto.len());
        let palabra = &self.texto[self.pos..fin];   // presta del String interno
        self.pos = fin + 1;
        Some(palabra)
    }
}
