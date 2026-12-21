fn main() {
    // Asociado: el Item se deduce solo, cero anotaciones
    let suma: u32 = Contador::nuevo(5).map(|x| x * 2).sum();

    // Generico: a veces hay que desambiguar cual implementacion
    let n = u32::from(3u8);          // ok, un solo origen plausible aqui
    let s = String::from("hola");    // el tipo del literal fija T = &str
}
