    // Tarea hardware: la dispara la interrupcion EXTI0. Prioridad 2.
    #[task(binds = EXTI0, local = [led], shared = [pulsaciones], priority = 2)]
    fn boton(mut cx: boton::Context) {
        cx.local.led.toggle();                    // recurso local: sin candado
        cx.shared.pulsaciones.lock(|n| *n += 1);  // recurso compartido: bajo candado
    }

    // Fondo de baja prioridad: lee el contador compartido.
    #[idle(shared = [pulsaciones])]
    fn idle(mut cx: idle::Context) -> ! {
        loop {
            let actual = cx.shared.pulsaciones.lock(|n| *n);
            let _ = actual;
        }
    }
