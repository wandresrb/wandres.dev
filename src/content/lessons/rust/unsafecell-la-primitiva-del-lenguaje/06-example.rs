use std::cell::UnsafeCell;

struct MiCell<T> {
    valor: UnsafeCell<T>,
}

impl<T: Copy> MiCell<T> {
    fn new(v: T) -> Self {
        MiCell { valor: UnsafeCell::new(v) }
    }

    fn get(&self) -> T {
        // SEGURO: devolvemos una COPIA, nunca un &T al interior,
        // asi que ninguna lectura puede solaparse con una escritura.
        unsafe { *self.valor.get() }
    }

    fn set(&self, v: T) {
        // SEGURO: MiCell es !Sync, luego ningun otro hilo escribe a la vez,
        // y como get copia, no hay un &T vivo que esto invalide.
        unsafe { *self.valor.get() = v; }
    }
}
