pub struct Documento<'a> {
    pub titulo: &'a str,
    pub cuerpo: &'a str,
}

pub struct Linea<'a> {
    pub documento: &'a str,
    pub numero: usize,
    pub texto: &'a str,
}
