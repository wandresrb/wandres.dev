fn incrementa(r: &mut i32) {
    *r += 1;   // `*r` es el lugar; escribir ahí modifica el `i32` del dueño
}

fn main() {
    let mut n = 41;
    incrementa(&mut n);   // requiere que `n` sea `mut`
    assert_eq!(n, 42);
}
