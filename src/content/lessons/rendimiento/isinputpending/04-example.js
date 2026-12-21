// Solo entradas discretas: clic, tecla, toque. Ignora movimiento de puntero.
navigator.scheduling.isInputPending({ includeContinuous: false });   // por defecto

// Incluye tambien las continuas: mousemove, pointermove, wheel
navigator.scheduling.isInputPending({ includeContinuous: true });
