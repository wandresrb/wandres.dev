let gpioc = dp.GPIOC.split();          // el HAL enciende el reloj por ti
let mut led = gpioc.pc13.into_push_pull_output();
led.set_high();                        // una intencion, no tres registros
