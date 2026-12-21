use std::ffi::CString;
use core::ffi::c_char;

#[unsafe(no_mangle)]
pub extern "C" fn saludo() -> *mut c_char {
    CString::new("hola desde Rust").unwrap().into_raw()   // cede la propiedad
}

#[unsafe(no_mangle)]
pub unsafe extern "C" fn liberar_cadena(p: *mut c_char) {
    if p.is_null() { return; }
    drop(unsafe { CString::from_raw(p) });   // reclama y libera con el asignador de Rust
}
