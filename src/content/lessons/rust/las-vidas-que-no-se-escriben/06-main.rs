struct Lector<'a> {
    resto: &'a str,
}

impl<'a> Lector<'a> {
    fn new(texto: &'a str) -> Lector<'a> {
        Lector { resto: texto }
    }

    fn siguiente(&mut self) -> Option<&str> {
        if self.resto.is_empty() {
            return None;
        }
        let (linea, resto) = match self.resto.split_once('\n') {
            Some(partes) => partes,
            None => (self.resto, ""),
        };
        self.resto = resto;
        Some(linea)
    }
}
