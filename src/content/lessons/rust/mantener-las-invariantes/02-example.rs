use std::mem::MaybeUninit;

pub struct Pila<T> {
    datos: Box<[MaybeUninit<T>]>, // capacidad = datos.len()
    len: usize,
}
