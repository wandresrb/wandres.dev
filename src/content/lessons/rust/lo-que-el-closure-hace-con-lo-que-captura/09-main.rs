fn main() {
    let informe = String::from("3 palabras");
    let entregar = || informe;
    let a = entregar();
    let b = entregar();
    println!("{a} {b}");
}
