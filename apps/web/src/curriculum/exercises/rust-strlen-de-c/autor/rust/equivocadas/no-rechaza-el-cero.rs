// concepto: rust-ffi
use std::ffi::{CStr, c_char};

unsafe extern "C" {
    fn strlen(s: *const c_char) -> usize;
}

pub fn largo(s: &CStr) -> usize {
    unsafe { strlen(s.as_ptr()) }
}

pub fn largo_de(texto: &str) -> Option<usize> {
    Some(texto.len())
}
