use std::marker::PhantomData;
use std::mem::size_of;

struct Marca<T>(String, PhantomData<T>);

fn main() {
    assert_eq!(size_of::<PhantomData<u64>>(), 0);
    assert_eq!(size_of::<Marca<f64>>(), size_of::<String>()); // el marcador no pesa
}
