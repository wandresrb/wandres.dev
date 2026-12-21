use std::marker::PhantomData;

struct Marca<T> {
    nombre: String,
    _tipo: PhantomData<T>,   // usa T; ocupa cero bytes
}
