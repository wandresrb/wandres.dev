fn dividir(dividendo: i32, divisor: i32) -> (i32, i32) {
    (dividendo / divisor, dividendo % divisor)  // cociente y resto
}

fn main() {
    let (cociente, resto) = dividir(17, 5);
    println!("{cociente} resto {resto}");   // 3 resto 2
}
