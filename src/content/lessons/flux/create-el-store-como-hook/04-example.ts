// fusion superficial: cupon se conserva
set({ lineas: [] })

// segundo argumento true: reemplazo total del estado
set({ lineas: [], cupon: null, anadir, aplicarCupon }, true)

// anidamiento profundo sin immer: propagacion a mano
set((s) => ({ envio: { ...s.envio, pais: 'ES' } }))
