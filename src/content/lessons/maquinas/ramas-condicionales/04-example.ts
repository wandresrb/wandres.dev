trasDireccion: {
  always: [
    { target: 'verificacion', guard: 'requiereVerificacion' },
    { target: 'pago', guard: 'tieneMetodoGuardado' },
    { target: 'metodoPago' },
  ],
},
