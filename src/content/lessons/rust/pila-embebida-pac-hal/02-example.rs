let dp = pac::Peripherals::take().unwrap();

// Habilitar el reloj del puerto C (sin esto, el periferico esta muerto)
dp.RCC.ahb1enr.modify(|_, w| w.gpiocen().set_bit());

// PC13 como salida de proposito general
dp.GPIOC.moder.modify(|_, w| w.moder13().output());

// Poner el pin en alto por el registro atomico set/reset
dp.GPIOC.bsrr.write(|w| w.bs13().set_bit());
