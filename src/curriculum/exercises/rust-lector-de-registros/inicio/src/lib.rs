#[derive(Debug, PartialEq)]
pub struct Registro<'a> {
    pub nivel: &'a str,
    pub origen: &'a str,
    pub mensaje: &'a str,
}

pub struct Lector<'a> {
    resto: &'a str,
}

impl<'a> Lector<'a> {
    pub fn nuevo(texto: &'a str) -> Lector<'a> {
        Lector { resto: texto }
    }

    pub fn siguiente(&mut self) -> Option<Registro<'a>> {
        let _ = self.resto;
        None
    }
}

pub fn de_nivel<'a>(texto: &'a str, nivel: &str) -> Vec<Registro<'a>> {
    let _ = (texto, nivel);
    Vec::new()
}

pub fn mensaje_mas_largo(texto: &str) -> Option<&str> {
    let _ = texto;
    None
}
