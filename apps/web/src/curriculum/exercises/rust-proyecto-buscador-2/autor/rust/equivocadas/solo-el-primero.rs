// concepto: rust-anotar-vidas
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
    let mut lista = Vec::new();
    let mut inicio = None;
    for (i, letra) in texto.char_indices() {
        match (letra.is_alphanumeric(), inicio) {
            (true, None) => inicio = Some(i),
            (false, Some(desde)) => {
                lista.push(&texto[desde..i]);
                inicio = None;
            }
            _ => {}
        }
    }
    if let Some(desde) = inicio {
        lista.push(&texto[desde..]);
    }
    lista
}

pub fn documentos(corpus: &str) -> Vec<Documento<'_>> {
    let mut lista = Vec::new();
    let mut abierto: Option<(&str, usize)> = None;
    let mut posicion = 0;
    for linea in corpus.split_inclusive('\n') {
        if let Some(titulo) = linea.strip_prefix('#') {
            if let Some((titulo, desde)) = abierto {
                lista.push(Documento {
                    titulo,
                    cuerpo: &corpus[desde..posicion],
                });
            }
            abierto = Some((titulo.trim(), posicion + linea.len()));
        }
        posicion += linea.len();
    }
    if let Some((titulo, desde)) = abierto {
        lista.push(Documento {
            titulo,
            cuerpo: &corpus[desde..],
        });
    }
    lista
}

impl<'a> Documento<'a> {
    pub fn lineas_con(&self, palabra: &str) -> Vec<Linea<'a>> {
        let mut lista = Vec::new();
        for (i, texto) in self.cuerpo.lines().enumerate() {
            if palabras(texto).contains(&palabra) {
                lista.push(Linea {
                    documento: self.titulo,
                    numero: i + 1,
                    texto,
                });
            }
        }
        lista
    }
}

pub fn buscar<'a>(corpus: &'a str, palabra: &str) -> Vec<Linea<'a>> {
    let mut lista = Vec::new();
    if let Some(documento) = documentos(corpus).first() {
        lista.extend(documento.lineas_con(palabra));
    }
    lista
}
