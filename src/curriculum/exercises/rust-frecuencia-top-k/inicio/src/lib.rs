use std::collections::HashMap;

pub fn palabras(texto: &str) -> Vec<String> {
    let _ = texto;
    Vec::new()
}

pub fn frecuencias(palabras: &[String]) -> HashMap<String, usize> {
    let _ = palabras;
    HashMap::new()
}

pub fn top_k(
    frecuencias: &HashMap<String, usize>,
    k: usize,
    minimo: usize,
) -> Vec<(String, usize)> {
    let _ = (frecuencias, k, minimo);
    Vec::new()
}

pub fn agrupar_por_inicial(palabras: &[String]) -> HashMap<char, Vec<String>> {
    let _ = palabras;
    HashMap::new()
}
