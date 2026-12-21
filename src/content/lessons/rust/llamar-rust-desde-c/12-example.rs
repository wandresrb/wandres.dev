use core::ffi::{c_int, c_void};

extern "C" fn comparar(a: *const c_void, b: *const c_void) -> c_int {
    let (x, y) = unsafe { (*(a as *const c_int), *(b as *const c_int)) };
    ((x > y) as c_int) - ((x < y) as c_int)   // comparador sin desbordamiento
}

unsafe extern "C" {
    fn qsort(base: *mut c_void, n: usize, tam: usize,
             cmp: extern "C" fn(*const c_void, *const c_void) -> c_int);
}
