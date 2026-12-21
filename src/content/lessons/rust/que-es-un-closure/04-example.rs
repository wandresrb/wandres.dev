fn main() {
    let y = 10;
    let sumar = |x| x + y;   // captura `y` del entorno
    println!("{}", sumar(5)); // 15
}
