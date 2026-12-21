use core::ffi::{c_char, c_int};

unsafe extern "C" {
    // Asegurar que la firma es correcta sigue siendo cosa tuya,
    // pero llamarla no exige nada mas: es segura de invocar.
    safe fn abs(input: c_int) -> c_int;

    // El llamador DEBE garantizar que s apunta a bytes validos
    // terminados en un nulo. Por eso invocarla es unsafe.
    unsafe fn strlen(s: *const c_char) -> usize;
}
