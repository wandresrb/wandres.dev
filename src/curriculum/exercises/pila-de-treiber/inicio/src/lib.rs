//! Una pila de Treiber. Los nodos sacados no se liberan: ver el enunciado.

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

// Los nodos solo se comparten a través de la cabeza atómica.
unsafe impl Sync for Pila {}
unsafe impl Send for Pila {}

impl Pila {
    pub fn push(&self, x: i64) {
        // Escribe aquí: crea el nodo y repite el CAS
        todo!("escribe esta función")
    }

    pub fn pop(&self) -> Option<i64> {
        // Escribe aquí: lee, y repite el CAS hasta el siguiente
        todo!("escribe esta función")
    }
}
