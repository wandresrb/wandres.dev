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
    for documento in documentos(corpus) {
        lista.extend(documento.lineas_con(palabra));
    }
    lista
}

#[derive(Debug, PartialEq)]
pub enum Modo {
    Lineas,
    Contar,
    Documentos,
}

#[derive(Debug, PartialEq)]
pub struct Opciones {
    pub modo: Modo,
    pub ignorar_mayusculas: bool,
    pub palabra: String,
}

#[derive(Debug, PartialEq)]
pub enum ErrorDeUso {
    OpcionDesconocida(String),
    DosModos,
    SobraUnaPalabra(String),
    FaltaLaPalabra,
}

#[derive(Debug, PartialEq)]
pub enum ErrorDeCorpus {
    TextoSinTitulo { linea: usize },
    TituloVacio { linea: usize },
    TituloRepetido { linea: usize, titulo: String },
}

#[derive(Debug, PartialEq)]
pub enum Error {
    Uso(ErrorDeUso),
    Corpus(ErrorDeCorpus),
}

pub fn leer_opciones(args: &[&str]) -> Result<Opciones, ErrorDeUso> {
    let mut modo = None;
    let mut ignorar_mayusculas = false;
    let mut palabra: Option<&str> = None;
    for &arg in args {
        let elegido = match arg {
            "-c" => Some(Modo::Contar),
            "-l" => Some(Modo::Documentos),
            "-i" => {
                ignorar_mayusculas = true;
                None
            }
            _ if arg.starts_with('-') => {
                return Err(ErrorDeUso::OpcionDesconocida(arg.to_string()));
            }
            _ => {
                if palabra.is_some() {
                    return Err(ErrorDeUso::SobraUnaPalabra(arg.to_string()));
                }
                palabra = Some(arg);
                None
            }
        };
        if let Some(nuevo) = elegido {
            if modo.as_ref().is_some_and(|actual| *actual != nuevo) {
                return Err(ErrorDeUso::DosModos);
            }
            modo = Some(nuevo);
        }
    }
    let palabra = palabra.ok_or(ErrorDeUso::FaltaLaPalabra)?;
    Ok(Opciones {
        modo: modo.unwrap_or(Modo::Lineas),
        ignorar_mayusculas,
        palabra: palabra.to_string(),
    })
}

pub fn leer_corpus(corpus: &str) -> Result<Vec<Documento<'_>>, ErrorDeCorpus> {
    let mut titulos: Vec<&str> = Vec::new();
    for (i, linea) in corpus.lines().enumerate() {
        let numero = i + 1;
        match linea.strip_prefix('#') {
            Some(titulo) => {
                let titulo = titulo.trim();
                if titulo.is_empty() {
                    return Err(ErrorDeCorpus::TituloVacio { linea: numero });
                }
                if titulos.contains(&titulo) {
                    return Err(ErrorDeCorpus::TituloRepetido {
                        linea: numero,
                        titulo: titulo.to_string(),
                    });
                }
                titulos.push(titulo);
            }
            None if titulos.is_empty() && !linea.trim().is_empty() => {
                return Err(ErrorDeCorpus::TextoSinTitulo { linea: numero });
            }
            None => {}
        }
    }
    Ok(documentos(corpus))
}

fn coincide(linea: &str, opciones: &Opciones) -> bool {
    if opciones.ignorar_mayusculas {
        let buscada = opciones.palabra.to_lowercase();
        palabras(linea).iter().any(|p| p.to_lowercase() == buscada)
    } else {
        palabras(linea).contains(&opciones.palabra.as_str())
    }
}

pub fn ejecutar(args: &[&str], corpus: &str) -> Result<String, Error> {
    let opciones = leer_opciones(args).map_err(Error::Uso)?;
    let documentos = leer_corpus(corpus).map_err(Error::Corpus)?;
    let mut salida = String::new();
    let mut cuenta = 0;
    for documento in &documentos {
        let mut en_este = false;
        for (i, linea) in documento.cuerpo.lines().enumerate() {
            if !coincide(linea, &opciones) {
                continue;
            }
            cuenta += 1;
            if opciones.modo == Modo::Lineas {
                salida.push_str(&format!("{}:{}: {}\n", documento.titulo, i + 1, linea));
            }
            if opciones.modo == Modo::Documentos && !en_este {
                salida.push_str(&format!("{}\n", documento.titulo));
            }
            en_este = true;
        }
    }
    if opciones.modo == Modo::Contar {
        salida = format!("{cuenta}\n");
    }
    Ok(salida)
}

#[derive(Debug, PartialEq)]
pub struct Resultado<'a> {
    pub titulo: &'a str,
    pub puntaje: usize,
}

pub struct Indice {}

impl Indice {
    pub fn nuevo(corpus: &str) -> Indice {
        todo!()
    }

    pub fn documentos(&self) -> usize {
        todo!()
    }

    pub fn vocabulario(&self) -> usize {
        todo!()
    }

    pub fn apariciones(&self, palabra: &str) -> Vec<(usize, usize)> {
        todo!()
    }

    pub fn buscar(&self, consulta: &str) -> Vec<Resultado<'_>> {
        todo!()
    }
}
