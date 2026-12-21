#![no_std]
use core::panic::PanicInfo;

#[panic_handler]
fn al_entrar_en_panico(_info: &PanicInfo) -> ! {
    loop {}   // en un micro: quiza señalar el fallo por un pin y colgar
}
