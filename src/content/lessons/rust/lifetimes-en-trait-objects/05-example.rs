trait Dibuja { fn render(&self) -> String; }
struct Etiqueta<'a> { texto: &'a str }
impl<'a> Dibuja for Etiqueta<'a> {
    fn render(&self) -> String { self.texto.to_string() }
}

fn en_caja_mal(s: &str) -> Box<dyn Dibuja> {   // = Box<dyn Dibuja + 'static>: ERROR
    Box::new(Etiqueta { texto: s })            // Etiqueta<'_> presta de s, no es 'static
}
