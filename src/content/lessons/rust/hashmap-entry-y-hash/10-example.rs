// Con el crate `rustc-hash`: mismo HashMap, hasher no criptografico y mas rapido.
use rustc_hash::FxHashMap;

fn main() {
    let mut veloz: FxHashMap<u32, &str> = FxHashMap::default();
    veloz.insert(7, "siete");     // misma API, sin resistencia a HashDoS
}
