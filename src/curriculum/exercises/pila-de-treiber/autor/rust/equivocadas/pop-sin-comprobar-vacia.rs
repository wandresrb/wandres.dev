// concepto: pila-sin-bloqueo
// error: pop-sin-comprobar-vacia

use std::ptr;
use std::sync::atomic::{AtomicPtr, Ordering};

struct Nodo {
    valor: i64,
    siguiente: *mut Nodo,
}

pub struct Pila {
    cabeza: AtomicPtr<Nodo>,
}

impl Default for Pila {
    fn default() -> Self {
        Self { cabeza: AtomicPtr::new(ptr::null_mut()) }
    }
}

unsafe impl Sync for Pila {}
unsafe impl Send for Pila {}

impl Pila {
    pub fn push(&self, x: i64) {
        let n = Box::into_raw(Box::new(Nodo { valor: x, siguiente: ptr::null_mut() }));
        loop {
            let c = self.cabeza.load(Ordering::Acquire);
            unsafe { (*n).siguiente = c };
            if self.cabeza.compare_exchange(c, n, Ordering::AcqRel, Ordering::Acquire).is_ok() {
                return;
            }
        }
    }

    pub fn pop(&self) -> Option<i64> {
        loop {
            let c = self.cabeza.load(Ordering::Acquire);
            if c.is_null() {
                return Some(0);
            }
            let s = unsafe { (*c).siguiente };
            if self.cabeza.compare_exchange(c, s, Ordering::AcqRel, Ordering::Acquire).is_ok() {
                return Some(unsafe { (*c).valor });
            }
        }
    }
}
