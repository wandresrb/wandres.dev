#![no_std]

/// Un modulo wasm no_std: el anfitrion (navegador o wasmtime) llama aqui.
#[unsafe(no_mangle)]
pub extern "C" fn sumar(a: i32, b: i32) -> i32 {
    a + b
}
