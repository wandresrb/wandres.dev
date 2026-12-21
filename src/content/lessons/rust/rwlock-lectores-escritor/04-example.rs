use std::sync::{Arc, RwLock};
use std::collections::HashMap;

type Cache = Arc<RwLock<HashMap<String, u64>>>;

fn consultar(cache: &Cache, clave: &str) -> Option<u64> {
    let mapa = cache.read().unwrap();       // lectura concurrente
    mapa.get(clave).copied()
}

fn actualizar(cache: &Cache, clave: String, valor: u64) {
    let mut mapa = cache.write().unwrap();  // exclusiva y breve
    mapa.insert(clave, valor);
}
