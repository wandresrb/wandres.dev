fn main() {
    let s = "café €";       // bytes UTF-8: c,a,f = 1 byte; é = 2; espacio = 1; € = 3
    println!("{} bytes", s.len());          // 8, NO 6
    println!("{} escalares", s.chars().count()); // 6

    // Bytes que no son UTF-8 -> no puede haber un &str: la conversión es falible
    let crudos = vec![0xFF, 0xFE];
    assert!(String::from_utf8(crudos).is_err()); // Err: el invariante lo impide
}
