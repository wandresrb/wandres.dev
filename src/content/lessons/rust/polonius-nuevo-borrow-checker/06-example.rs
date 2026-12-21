use std::collections::HashMap;

fn obtener_o_crear<'m>(mapa: &'m mut HashMap<u32, String>, clave: u32) -> &'m String {
    if let Some(valor) = mapa.get(&clave) {
        return valor;                       // camino A: devolvemos el préstamo compartido
    }
    mapa.insert(clave, String::from("nuevo")); // camino B: el préstamo de `get` ya murió
    &mapa[&clave]
}
