pub enum ErrorDeUso {
    OpcionDesconocida(String),
    DosModos,
    SobraUnaPalabra(String),
    FaltaLaPalabra,
}

pub enum ErrorDeCorpus {
    TextoSinTitulo { linea: usize },
    TituloVacio { linea: usize },
    TituloRepetido { linea: usize, titulo: String },
}

pub enum Error {
    Uso(ErrorDeUso),
    Corpus(ErrorDeCorpus),
}
