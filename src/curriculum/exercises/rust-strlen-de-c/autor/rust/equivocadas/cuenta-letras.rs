// concepto: rust-ffi
use std::ffi::{CStr, CString};

pub fn largo(s: &CStr) -> usize {
    s.to_string_lossy().chars().count()
}

pub fn largo_de(texto: &str) -> Option<usize> {
    let en_c = CString::new(texto).ok()?;
    Some(largo(&en_c))
}
