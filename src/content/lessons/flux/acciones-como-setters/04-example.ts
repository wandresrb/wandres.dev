const checkoutSlice = createSlice({
  name: 'checkout',
  initialState: { paso: 'datos', pagando: false, error: null, pedidoId: null },
  reducers: {
    // El evento nombra el hecho; el reducer decide toda la forma resultante.
    pagoIniciado(e) {
      e.pagando = true
      e.error = null
    },
    pagoConfirmado(e, a: PayloadAction<{ pedidoId: string }>) {
      e.pagando = false
      e.paso = 'confirmacion'
      e.pedidoId = a.payload.pedidoId
    },
    pagoRechazado(e, a: PayloadAction<{ motivo: string }>) {
      e.pagando = false
      e.error = a.payload.motivo
    },
  },
})
