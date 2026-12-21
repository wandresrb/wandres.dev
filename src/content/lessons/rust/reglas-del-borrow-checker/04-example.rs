fn main() {
    let mut saldo = 100;
    let lector = &saldo;         // préstamo compartido: empieza aquí
    let escritor = &mut saldo;   // ERROR E0502: ya hay un `&` compartido vivo
    println!("{lector} {escritor}");
}
