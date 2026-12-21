use stm32f4xx_hal::pac;

let dp = pac::Peripherals::take().unwrap(); // Some la 1a vez
// let otro = pac::Peripherals::take();     // devolveria None: ya no eres el unico
let gpioa = dp.GPIOA; // mueves el puerto fuera: ahora su dueno es esta variable
