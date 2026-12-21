struct Marca<T> {
    nombre: String,
}
// error[E0392]: parameter `T` is never used
// help: consider removing `T`, or using a marker such as `PhantomData`
