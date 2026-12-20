use std::collections::HashMap;

pub struct Archivo {
    pub nombre: String,
    pub texto: String,
}

#[derive(Debug, PartialEq)]
pub struct Conteo {
    pub por_archivo: Vec<(String, usize)>,
    pub frecuencias: HashMap<String, usize>,
}

pub fn palabras(texto: &str) -> Vec<String> {
    texto
        .split(|c: char| !c.is_alphabetic())
        .filter(|p| !p.is_empty())
        .map(|p| p.to_lowercase())
        .collect()
}

pub fn contar_en_paralelo(archivos: Vec<Archivo>, hilos: usize) -> Conteo {
    let _ = (archivos, hilos);
    todo!()
}
