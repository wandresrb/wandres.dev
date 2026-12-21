use std::collections::HashMap;

fn indexar(registros: &[(String, u64)]) -> HashMap<String, u64> {
    let mut mapa = HashMap::new();
    for (nombre, valor) in registros {
        mapa.insert(nombre.clone(), *valor); // clon barato de la clave: correcto y claro
    }
    mapa
}
