let gpioc = dp.GPIOC.split();
let mut led = gpioc.pc13.into_push_pull_output(); // tipo: Output push-pull
led.set_high(); // existe para una salida

// let x = led.is_high();  // NO COMPILA: is_high no existe para un pin de salida
