/// Envuelve el dato T junto al mutex de C que lo protege.
pub struct Mutex<T> {
    mutex: Opaque<bindings::mutex>,   // el mutex de C, no movible
    dato: UnsafeCell<T>,              // el dato protegido
}

impl<T> Mutex<T> {
    pub fn lock(&self) -> Guard<'_, T> {
        // SAFETY: self.mutex esta inicializado y permanece fijo en
        // memoria mientras exista este Mutex; el tipo lo garantiza.
        unsafe { bindings::mutex_lock(self.mutex.get()) };
        Guard { mutex: self }
    }
}
