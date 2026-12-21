// Mal: un cajon sin dueno que crece por acumulacion
const comun = createSlice({
  name: 'comun',
  initialState: { usuario: null, tema: 'oscuro', ultimoPedidoId: null, abierto: false },
  reducers: { set: (s, a) => ({ ...s, ...a.payload }) },
})

// Bien: transversales con nombre, cada uno con su razon de cambio
const sesion = createSlice({ name: 'sesion', initialState: { usuario: null }, reducers: {} })
const preferencias = createSlice({ name: 'preferencias', initialState: { tema: 'oscuro' }, reducers: {} })
