struct Buffer { datos: String }

impl Buffer {
    // Escribes esto:
    fn buscar(&self, patron: &str) -> &str {
        match self.datos.find(patron) {
            Some(i) => &self.datos[i..],
            None => "",
        }
    }
    // El compilador lo lee como:
    // fn buscar<'s, 'p>(&'s self, patron: &'p str) -> &'s str
}
