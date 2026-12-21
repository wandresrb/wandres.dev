// El emisor no sabe quien escucha; los oyentes se suman sin tocarlo.
const carritoSlice = createSlice({
  name: 'carrito',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(sesionCerrada, () => initialState)
    b.addCase(organizacionCambiada, () => initialState)
  },
})
