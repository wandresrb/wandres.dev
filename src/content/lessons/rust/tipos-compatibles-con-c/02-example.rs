use core::ffi::c_int;

#[repr(C)]
struct Punto {
    x: c_int,
    y: c_int,
}

unsafe extern "C" {
    fn distancia_origen(p: Punto) -> f64;
}
