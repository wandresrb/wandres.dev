// Sospechoso: un thunk de carrito que gobierna otros dos dominios
export const finalizar = createAsyncThunk('carrito/finalizar', async (_, api) => {
  const s = api.getState() as RootState
  if (s.usuarios.actual.plan === 'basico') api.dispatch(mostrarAviso())
  api.dispatch(facturacionIniciada())
})

// Preferible: el listener vive por encima y reacciona al hecho
listener.startListening({
  actionCreator: pedidoConfirmado,
  effect: async (accion, api) => { api.dispatch(facturacionIniciada()) },
})
