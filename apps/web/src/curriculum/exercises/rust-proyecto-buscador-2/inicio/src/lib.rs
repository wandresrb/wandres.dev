#[derive(Debug, PartialEq)]
pub struct Documento<'a> {
    pub titulo: &'a str,
    pub cuerpo: &'a str,
}

#[derive(Debug, PartialEq)]
pub struct Linea<'a> {
    pub documento: &'a str,
    pub numero: usize,
    pub texto: &'a str,
}

pub fn palabras(texto: &str) -> Vec<&str> {
    todo!()
}

pub fn documentos(corpus: &str) -> Vec<Documento<'_>> {
    todo!()
}

impl<'a> Documento<'a> {
    pub fn lineas_con(&self, palabra: &str) -> Vec<Linea> {
        todo!()
    }
}

pub fn buscar(corpus: &str, palabra: &str) -> Vec<Linea> {
    todo!()
}
