fn duplica(n: i32) -> i32 { n * 2 }

fn main() {
    let x = 10;
    let y = duplica(x);    // x se COPIA al pasarse: sigue válido
    println!("{x} y {y}"); // 10 y 20, ambos usables
}
