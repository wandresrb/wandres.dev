// Declarar una funcion C para llamarla desde Rust: esto es la FFI.
extern "C" {
    fn kfree(objp: *const core::ffi::c_void);
}

// Una struct compartida con C debe tener el layout de C, no el de Rust.
#[repr(C)]
struct Cabecera {
    longitud: u32,
    banderas: u32,
}
