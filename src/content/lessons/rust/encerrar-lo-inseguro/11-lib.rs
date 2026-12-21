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
