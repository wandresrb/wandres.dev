use core::ffi::c_int;
use std::panic::catch_unwind;

#[unsafe(no_mangle)]
pub extern "C" fn dividir(a: c_int, b: c_int) -> c_int {
    let resultado = catch_unwind(|| {
        if b == 0 { panic!("division por cero"); }
        a / b
    });
    resultado.unwrap_or(-1)   // convierte el panic en un codigo de error
}
