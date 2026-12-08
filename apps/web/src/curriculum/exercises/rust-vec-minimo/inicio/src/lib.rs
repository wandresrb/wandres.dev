use std::alloc::{self, Layout};
use std::ptr;
use std::slice;

pub struct VecMinimo<T> {
    ptr: *mut T,
    cap: usize,
    len: usize,
}

impl<T> VecMinimo<T> {
    pub fn new() -> VecMinimo<T> {
        todo!()
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn capacity(&self) -> usize {
        self.cap
    }

    pub fn push(&mut self, valor: T) {
        let _ = valor;
        todo!()
    }

    pub fn pop(&mut self) -> Option<T> {
        todo!()
    }

    pub fn get(&self, i: usize) -> Option<&T> {
        let _ = i;
        todo!()
    }

    pub fn get_mut(&mut self, i: usize) -> Option<&mut T> {
        let _ = i;
        todo!()
    }

    pub fn insert(&mut self, i: usize, valor: T) {
        let _ = (i, valor);
        todo!()
    }

    pub fn remove(&mut self, i: usize) -> T {
        let _ = i;
        todo!()
    }

    pub fn as_slice(&self) -> &[T] {
        todo!()
    }
}

impl<T> Drop for VecMinimo<T> {
    fn drop(&mut self) {}
}
