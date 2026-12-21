// Dos entradas prestadas, pero la salida es dueña: cero lifetimes.
fn concatena(a: &str, b: &str) -> String {
    format!("{a}{b}")   // devuelve un String nuevo, sin ninguna referencia que atar
}
