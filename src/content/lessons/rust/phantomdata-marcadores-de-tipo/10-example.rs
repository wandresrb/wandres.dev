use std::marker::PhantomData;

struct MiCaja<T> {
    ptr: *const T,               // un puntero crudo NO implica propiedad
    _propiedad: PhantomData<T>,  // le decimos que SI poseemos un T
}
