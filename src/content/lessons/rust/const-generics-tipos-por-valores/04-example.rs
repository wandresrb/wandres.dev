use std::mem::size_of;

fn main() {
    assert_eq!(size_of::<Vector<3>>(), 24);   // 3 por 8 bytes
    assert_eq!(size_of::<Vector<4>>(), 32);   // 4 por 8 bytes, y es otro tipo
}
