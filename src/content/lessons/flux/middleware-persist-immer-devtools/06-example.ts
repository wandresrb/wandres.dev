persist(inicializador, {
  name: 'carrito',
  version: 2,
  partialize: (s) => ({ lineas: s.lineas, cupon: s.cupon }),   // nada de funciones
  migrate: (guardado, version) => {
    if (version < 2) return { ...guardado, cupon: null }        // la clave es nueva
    return guardado
  },
  onRehydrateStorage: () => (estado, error) => {
    if (error) console.error('rehidratacion fallida', error)
  },
})
