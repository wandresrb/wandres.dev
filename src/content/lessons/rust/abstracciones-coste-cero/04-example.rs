use std::mem::size_of;

fn main() {
    assert_eq!(size_of::<&i32>(), 8);
    assert_eq!(size_of::<Option<&i32>>(), 8);   // mismo tamano: nicho del puntero nulo
    assert_eq!(size_of::<Option<Box<i32>>>(), 8);
}
