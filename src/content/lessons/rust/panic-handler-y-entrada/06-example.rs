use core::fmt::Write;
use core::panic::PanicInfo;

#[panic_handler]
fn al_entrar_en_panico(info: &PanicInfo) -> ! {
    if let Some(lugar) = info.location() {
        // suponiendo un uart() que implementa core::fmt::Write:
        let _ = writeln!(uart(), "PANICO en {}:{}", lugar.file(), lugar.line());
    }
    loop {}
}
