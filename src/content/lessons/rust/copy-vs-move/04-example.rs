fn imprime(n: i32) { println!("{n}"); }

fn main() {
    let x = 42;
    imprime(x);
    imprime(x);   // válido: cada llamada copió x, no lo movió
    println!("{x}");
}
