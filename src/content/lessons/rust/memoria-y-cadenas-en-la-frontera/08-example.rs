use core::ffi::{c_char, c_int};

#[repr(C)]
pub struct Conexion { _priv: [u8; 0] }   // opaco: no se puede desreferenciar

unsafe extern "C" {
    fn abrir(ruta: *const c_char) -> *mut Conexion;
    fn consultar(c: *mut Conexion, sql: *const c_char) -> c_int;
    fn cerrar(c: *mut Conexion);
}
