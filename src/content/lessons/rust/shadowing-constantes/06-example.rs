fn main() {
    let entrada = "  42  ";            // &str crudo
    let entrada = entrada.trim();      // &str recortado
    let entrada: i32 = entrada.parse().unwrap(); // i32 final
    println!("{}", entrada + 1);
}
