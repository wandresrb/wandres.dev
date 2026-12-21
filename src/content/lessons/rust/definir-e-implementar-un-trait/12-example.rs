struct Nota { titulo: String }

impl Documento for Nota {
    fn titulo(&self) -> &str { &self.titulo }
    fn renombrar(&mut self, nuevo: String) { self.titulo = nuevo; }
    fn consumir(self) -> String { self.titulo }  // devuelve la pieza y disuelve la Nota
}
