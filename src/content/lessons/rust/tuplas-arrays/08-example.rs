fn main() {
    let dias: [&str; 3] = ["lun", "mar", "mié"];
    let ceros = [0; 5];          // sintaxis de repetición: [0,0,0,0,0]
    let bytes: [u8; 4] = [0xde, 0xad, 0xbe, 0xef];

    println!("{}", dias[0]);     // indexación con usize, base 0
    println!("{}", dias.len());  // 3, conocido en compilación
}
