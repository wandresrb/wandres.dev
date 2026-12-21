impl<'a> Lector<'a> {
    fn nuevo(texto: &'a str) -> Lector<'a>
    fn siguiente(&mut self) -> Option<Registro<'a>>
}

fn de_nivel<'a>(texto: &'a str, nivel: &str) -> Vec<Registro<'a>>
