let n: u8 = 200;
match n {
    0 => println!("cero"),
    1..=255 => println!("resto"),
} // OK: 0 y 1..=255 cubren todos los u8

match n {
    0 => println!("cero"),
    // ERROR E0004: non-exhaustive patterns: `1..=255` not covered
}
