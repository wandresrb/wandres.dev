use core::ffi::{c_char, c_int, c_uint, c_void};

unsafe extern "C" {
    fn procesar(datos: *mut c_void, longitud: c_uint) -> c_int;
    fn nombre_byte(indice: c_int) -> c_char;
}
