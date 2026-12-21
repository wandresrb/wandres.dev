use std::collections::HashMap;

fn main() {
    let texto = "el gato el perro el gato";
    let mut cuenta: HashMap<&str, u32> = HashMap::new();

    for palabra in texto.split_whitespace() {
        *cuenta.entry(palabra).or_insert(0) += 1; // UNA busqueda por palabra
    }
    // {"el": 3, "gato": 2, "perro": 1}

    // and_modify para el caso ocupado, or_insert para el vacio:
    let mut vistos: HashMap<&str, u32> = HashMap::new();
    vistos.entry("clave").and_modify(|n| *n += 1).or_insert(1);
}
