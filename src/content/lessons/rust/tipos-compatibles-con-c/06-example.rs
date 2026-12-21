use core::ffi::{c_char, CStr};
use std::ffi::CString;

// Rust -> C: CString posee una cadena en el heap, con nulo final garantizado.
fn hacia_c(s: &str) -> CString {
    CString::new(s).expect("no debe haber un nulo interior")
}

// C -> Rust: CStr toma prestada una cadena terminada en nulo que ya existe.
unsafe fn desde_c(p: *const c_char) -> String {
    let cstr = unsafe { CStr::from_ptr(p) };  // recorre hasta el nulo
    cstr.to_string_lossy().into_owned()
}
