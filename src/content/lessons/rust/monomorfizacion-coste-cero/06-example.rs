use std::mem::size_of;

struct Caja<T> {
    valor: T,
}

fn main() {
    assert_eq!(size_of::<Caja<u8>>(), 1);   // una instanciación
    assert_eq!(size_of::<Caja<i64>>(), 8);  // otra, con otro tamaño
}
