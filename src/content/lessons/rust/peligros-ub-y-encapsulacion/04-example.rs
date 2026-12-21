use std::alloc::{alloc, Layout};
use std::ptr::NonNull;

pub struct Pila<T> {
    datos: NonNull<T>,   // nunca nulo; dangling cuando cap == 0
    len: usize,          // invariante: los primeros len elementos estan vivos
    cap: usize,          // invariante: hay sitio reservado para cap elementos
}

impl<T> Pila<T> {
    pub fn nueva() -> Self {
        Pila { datos: NonNull::dangling(), len: 0, cap: 0 }
    }

    pub fn push(&mut self, v: T) {     // firma segura: nadie de fuera ve el unsafe
        if self.len == self.cap {
            self.crecer();             // reserva o duplica capacidad (unsafe dentro)
        }
        unsafe { self.datos.as_ptr().add(self.len).write(v); }
        self.len += 1;                 // se restablece la invariante antes de volver
    }

    // crecer(), pop(), Drop y Deref a &[T] van aqui, cada uno
    // guardando las invariantes tras su propio bloque unsafe.
}
