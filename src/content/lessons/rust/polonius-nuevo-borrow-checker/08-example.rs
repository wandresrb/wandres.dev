use std::collections::HashMap;

fn evaluar<'c>(cache: &'c mut HashMap<u32, u64>, clave: u32) -> &'c u64 {
    if cache.contains_key(&clave) {
        return &cache[&clave];        // camino A: ya estaba, devolvemos la referencia
    }
    let calculado = (clave as u64) * (clave as u64);
    cache.insert(clave, calculado);   // camino B: el préstamo previo ya murió
    &cache[&clave]
}
