match punto {
    (x, y) if x == y => println!("en la diagonal"),
    (x, y) if x + y == 0 => println!("en la antidiagonal"),
    (x, y) => println!("libre en ({x}, {y})"),
}
