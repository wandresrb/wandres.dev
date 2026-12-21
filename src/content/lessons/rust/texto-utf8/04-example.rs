fn main() {
    let s = "né";
    for c in s.chars() {   // escalares Unicode decodificados
        println!("char {c} ocupa {} bytes", c.len_utf8());
    } // n -> 1 byte, é -> 2 bytes

    for b in s.bytes() {   // los bytes crudos, sin decodificar
        print!("{b} ");    // 110 (n)  195 233 (los dos bytes de é)
    }
}
