#![no_std]
#![no_main]
use core::panic::PanicInfo;

#[panic_handler]
fn panico(_: &PanicInfo) -> ! { loop {} }

#[unsafe(no_mangle)]              // Rust 2024: no_mangle es un atributo unsafe
pub extern "C" fn _start() -> ! {
    // aqui empieza tu mundo; nadie lo llamara despues, asi que no retorna
    loop {}
}
