use std::ffi::{CStr, c_char};

unsafe extern "C" {
    fn strlen(s: *const c_char) -> usize;
}

fn main() {
    let saludo: &CStr = c"hola";
    let n = unsafe { strlen(saludo.as_ptr()) };
    println!("{n}");
}
