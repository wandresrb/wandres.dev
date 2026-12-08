// concepto: rust-unsafe-e-invariantes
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
        assert!(size_of::<T>() != 0, "VecMinimo no admite tipos de tamaño cero");
        VecMinimo {
            ptr: ptr::null_mut(),
            cap: 0,
            len: 0,
        }
    }

    pub fn len(&self) -> usize {
        self.len
    }

    pub fn capacity(&self) -> usize {
        self.cap
    }

    fn crecer(&mut self) {
        let nueva_cap = if self.cap == 0 { 4 } else { self.cap * 2 };
        let nuevo = Layout::array::<T>(nueva_cap).expect("capacidad demasiado grande");
        let bloque = if self.cap == 0 {
            unsafe { alloc::alloc(nuevo) }
        } else {
            let viejo = Layout::array::<T>(self.cap).unwrap();
            unsafe { alloc::realloc(self.ptr as *mut u8, viejo, nuevo.size()) }
        };
        if bloque.is_null() {
            alloc::handle_alloc_error(nuevo);
        }
        self.ptr = bloque as *mut T;
        self.cap = nueva_cap;
    }

    pub fn push(&mut self, valor: T) {
        if self.len == self.cap {
            self.crecer();
        }
        unsafe {
            ptr::write(self.ptr.add(self.len), valor);
        }
        self.len += 1;
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.len == 0 {
            return None;
        }
        unsafe { Some(ptr::read(self.ptr.add(self.len - 1))) }
    }

    pub fn get(&self, i: usize) -> Option<&T> {
        if i < self.len {
            unsafe { Some(&*self.ptr.add(i)) }
        } else {
            None
        }
    }

    pub fn get_mut(&mut self, i: usize) -> Option<&mut T> {
        if i < self.len {
            unsafe { Some(&mut *self.ptr.add(i)) }
        } else {
            None
        }
    }

    pub fn insert(&mut self, i: usize, valor: T) {
        assert!(i <= self.len, "posición {i} fuera de 0..={}", self.len);
        if self.len == self.cap {
            self.crecer();
        }
        unsafe {
            let lugar = self.ptr.add(i);
            ptr::copy(lugar, lugar.add(1), self.len - i);
            ptr::write(lugar, valor);
        }
        self.len += 1;
    }

    pub fn remove(&mut self, i: usize) -> T {
        assert!(i < self.len, "posición {i} fuera de 0..{}", self.len);
        self.len -= 1;
        unsafe {
            let lugar = self.ptr.add(i);
            let valor = ptr::read(lugar);
            ptr::copy(lugar.add(1), lugar, self.len - i);
            valor
        }
    }

    pub fn as_slice(&self) -> &[T] {
        if self.cap == 0 {
            &[]
        } else {
            unsafe { slice::from_raw_parts(self.ptr, self.len) }
        }
    }
}

impl<T> Drop for VecMinimo<T> {
    fn drop(&mut self) {
        unsafe {
            ptr::drop_in_place(ptr::slice_from_raw_parts_mut(self.ptr, self.len));
        }
        if self.cap != 0 {
            let layout = Layout::array::<T>(self.cap).unwrap();
            unsafe {
                alloc::dealloc(self.ptr as *mut u8, layout);
            }
        }
    }
}
