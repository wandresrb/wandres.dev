use kernel::sync::{new_mutex, Mutex};
use kernel::prelude::*;

#[pin_data]
struct Contadores {
    #[pin]
    aciertos: Mutex<u64>,
}

impl Contadores {
    fn incrementar(&self) {
        let mut guard = self.aciertos.lock();   // toma el lock; guard ES el permiso
        *guard += 1;
    }                                            // Drop de guard suelta el lock
}
