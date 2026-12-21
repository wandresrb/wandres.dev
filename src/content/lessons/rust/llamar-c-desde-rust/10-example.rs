use core::ffi::{c_char, c_int};

unsafe extern "C" {
    fn printf(formato: *const c_char, ...) -> c_int;
}
