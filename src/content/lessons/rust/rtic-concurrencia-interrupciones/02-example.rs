#![no_std]
#![no_main]
use panic_halt as _;

#[rtic::app(device = stm32f4xx_hal::pac, dispatchers = [SPI1])]
mod app {
    use stm32f4xx_hal::{prelude::*, gpio::{Output, gpioc::PC13}};

    #[shared]
    struct Shared {
        pulsaciones: u32,
    }

    #[local]
    struct Local {
        led: PC13<Output>,
    }

    #[init]
    fn init(cx: init::Context) -> (Shared, Local) {
        // configurar relojes, GPIO y habilitar la interrupcion EXTI0 del boton
        // ... (omitido)
        (Shared { pulsaciones: 0 }, Local { led })
    }
}
