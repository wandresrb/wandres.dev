use std::collections::HashMap;

fn main() {
    let texto = "el gato el perro el gato";
    let mut cuenta: HashMap<&str, u32> = HashMap::new();

    // INGENUO: dos busquedas por palabra
    for palabra in texto.split_whitespace() {
        if !cuenta.contains_key(palabra) {  // busqueda 1: hash + sondeo
            cuenta.insert(palabra, 0);       // busqueda 2: hash + sondeo
        }
        *cuenta.get_mut(palabra).unwrap() += 1; // busqueda 3: otra vez
    }
}
