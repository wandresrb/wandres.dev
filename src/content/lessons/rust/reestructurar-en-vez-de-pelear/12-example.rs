fn main() {
    let mut datos = vec![10, 20, 30];
    let primero;
    {
        let r = &datos[0];   // préstamo acotado a este bloque
        primero = *r;        // extrae por copia: `i32` es Copy
    }                        // la llave mata el préstamo aquí
    datos.push(primero);     // OK: fuera del scope no queda ningún préstamo vivo
    println!("{datos:?}");   // [10, 20, 30, 10]
}
