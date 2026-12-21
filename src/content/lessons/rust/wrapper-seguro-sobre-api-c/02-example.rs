use std::ptr::NonNull;

// Tipo opaco: solo lo manejamos por puntero, nunca por valor.
#[repr(C)]
struct Contexto {
    _priv: [u8; 0],
}

unsafe extern "C" {
    fn ctx_new() -> *mut Contexto;
    fn ctx_free(c: *mut Contexto);
    fn ctx_put(c: *mut Contexto, clave: u32, valor: u32) -> i32;
    fn ctx_get(c: *const Contexto, clave: u32, salida: *mut u32) -> i32;
}
