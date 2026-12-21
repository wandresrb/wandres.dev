use core::ffi::c_int;

#[repr(transparent)]
struct Descriptor(c_int);   // identico a c_int para C, distinto para Rust

unsafe extern "C" {
    fn cerrar(fd: Descriptor) -> c_int;
}
