// el mismo evento manejado en cada region: una difusion, tres transiciones
negrita: {
  initial: 'off',
  states: {
    off: { on: { TOGGLE_NEGRITA: 'on', QUITAR_FORMATO: 'off' } },
    on: { on: { TOGGLE_NEGRITA: 'off', QUITAR_FORMATO: 'off' } },
  },
},
// ... cursiva y subrayado declaran igualmente QUITAR_FORMATO: 'off'
