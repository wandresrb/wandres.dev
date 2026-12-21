use std::mem::size_of;

fn main() {
    assert_eq!(size_of::<Option<u64>>(), 16);      // sin nicho: 8 de dato + etiqueta
    assert_eq!(size_of::<Option<&u64>>(), 8);      // una referencia nunca es null: null = None
    assert_eq!(size_of::<Option<Box<u64>>>(), 8);  // igual: el puntero no nulo deja hueco
}
