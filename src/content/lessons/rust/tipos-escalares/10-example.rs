fn main() {
    let x: u8 = 255;
    let y = x + 1;   // debug: panic 'attempt to add with overflow'
                     // release: y == 0 (envuelve)
    println!("{y}");
}
