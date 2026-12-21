// concepto: rust-closures-y-capturas
use std::collections::HashMap;

pub fn palabras(texto: &str) -> Vec<String> {
    texto
        .split(|c: char| !c.is_alphabetic())
        .filter(|p| !p.is_empty())
        .map(|p| p.to_lowercase())
        .collect()
}

pub fn frecuencias(palabras: &[String]) -> HashMap<String, usize> {
    let mut veces = HashMap::new();
    for p in palabras {
        *veces.entry(p.clone()).or_insert(0) += 1;
    }
    veces
}

pub fn top_k(
    frecuencias: &HashMap<String, usize>,
    k: usize,
    minimo: usize,
) -> Vec<(String, usize)> {
    let mut pares: Vec<(String, usize)> = frecuencias
        .iter()
        .filter(|(p, _)| p.chars().count() >= minimo)
        .map(|(p, n)| (p.clone(), *n))
        .collect();
    pares.sort_by(|a, b| b.1.cmp(&a.1).then(b.0.cmp(&a.0)));
    pares.truncate(k);
    pares
}

pub fn agrupar_por_inicial(palabras: &[String]) -> HashMap<char, Vec<String>> {
    let mut grupos: HashMap<char, Vec<String>> = HashMap::new();
    for p in palabras {
        if let Some(inicial) = p.chars().next() {
            grupos.entry(inicial).or_default().push(p.clone());
        }
    }
    for grupo in grupos.values_mut() {
        grupo.sort();
        grupo.dedup();
    }
    grupos
}
