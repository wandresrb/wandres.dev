// concepto: rust-vec-y-hashmap
use std::collections::HashMap;

pub fn contar_votos(votos: &[&str]) -> HashMap<String, usize> {
    let mut conteo = HashMap::new();
    for voto in votos {
        *conteo.entry(voto.to_string()).or_insert(1) += 1;
    }
    conteo
}
