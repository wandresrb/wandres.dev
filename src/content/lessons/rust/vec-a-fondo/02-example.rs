fn main() {
    let mut v: Vec<i32> = Vec::new();   // len 0, cap 0: no reserva nada
    v.push(10);                          // len 1, cap 4 (primera reserva)
    v.push(20);                          // len 2, cap 4
    println!("len {} cap {}", v.len(), v.capacity()); // len 2 cap 4
}
