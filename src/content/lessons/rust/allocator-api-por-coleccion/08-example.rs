use core::mem::size_of;
// Global y System son ZST: no engordan la coleccion.
assert_eq!(size_of::<Vec<i32>>(), size_of::<Vec<i32, System>>());
