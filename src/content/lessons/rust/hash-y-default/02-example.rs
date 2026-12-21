use std::collections::HashMap;

#[derive(PartialEq, Eq, Hash)]
struct ClaveGeo {
    pais: String,
    ciudad: String,
}

fn main() {
    let mut poblacion = HashMap::new();
    poblacion.insert(
        ClaveGeo { pais: String::from("ES"), ciudad: String::from("Madrid") },
        3_300_000,
    );
    let clave = ClaveGeo { pais: String::from("ES"), ciudad: String::from("Madrid") };
    assert_eq!(poblacion.get(&clave), Some(&3_300_000));
}
