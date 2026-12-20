// concepto: rust-vec-y-hashmap
use std::collections::HashMap;

pub fn contar_votos(votos: &[&str]) -> HashMap<String, usize> {
    let mut conteo = HashMap::new();
    for voto in votos {
        conteo.insert(voto.to_string(), 1);
    }
    conteo
}
