// El unico agujero !Sync del lenguaje.
pub struct UnsafeCell<T: ?Sized> {
    value: T,
}
// Cualquier tipo que lo contenga pierde Sync, salvo que
// vuelva a demostrar por su cuenta la seguridad concurrente.
