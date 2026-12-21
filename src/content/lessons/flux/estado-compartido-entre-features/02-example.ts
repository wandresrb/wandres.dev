// Reflejo perezoso: el dato sube a la capa comun porque lo miran dos
const comun = createSlice({
  name: 'comun',
  initialState: { catalogo: [] as Producto[] },
  reducers: {},
})

// Disciplina: se queda con su dueno y publica una lectura
const catalogo = createSlice({
  name: 'catalogo',
  initialState: { items: [] as Producto[] },
  reducers: {},
  selectors: { selectItems: (s) => s.items },
})
export const { selectItems } = catalogo.selectors // lo usan buscador y carrito
