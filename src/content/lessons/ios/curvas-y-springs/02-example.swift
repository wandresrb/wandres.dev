// duration: cuánto tarda en asentarse, en la percepción del usuario.
// bounce:   cuánto se pasa de largo antes de estabilizarse. Rango útil de -1 a 1.
.spring(duration: 0.4, bounce: 0.0)    // amortiguamiento crítico: llega y para
.spring(duration: 0.4, bounce: 0.3)    // subamortiguado: rebota
.spring(duration: 0.4, bounce: -0.2)   // sobreamortiguado: se arrastra al final
