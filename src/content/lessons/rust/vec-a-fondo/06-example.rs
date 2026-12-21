fn main() {
    let mut v = Vec::with_capacity(1_000);  // una reserva, len 0 cap 1000
    for i in 0..1_000 {
        v.push(i);                           // ningun push reasigna
    }
    assert_eq!(v.len(), 1_000);
    assert!(v.capacity() >= 1_000);

    v.reserve(500);        // asegura sitio para 500 mas (puede sobre-reservar)
    v.shrink_to_fit();     // devuelve la capacidad sobrante al asignador
}
