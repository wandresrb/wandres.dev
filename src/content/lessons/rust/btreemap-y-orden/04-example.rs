use std::collections::BTreeMap;

fn main() {
    let mut notas = BTreeMap::new();
    for (k, v) in [(50, "E"), (65, "D"), (72, "C"), (88, "B"), (95, "A")] {
        notas.insert(k, v);
    }

    // Todas las claves en el intervalo semiabierto 65..90:
    for (nota, letra) in notas.range(65..90) {
        println!("{nota} -> {letra}");   // 65, 72, 88 en orden
    }

    // Extremos en O(log n), sin recorrer nada:
    println!("{:?}", notas.first_key_value()); // Some((50, "E"))
    println!("{:?}", notas.last_key_value());  // Some((95, "A"))
    let peor = notas.pop_first();               // saca y devuelve el minimo
    println!("{:?}", peor);                      // Some((50, "E"))
}
