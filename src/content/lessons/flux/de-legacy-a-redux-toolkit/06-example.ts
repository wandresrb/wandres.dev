const carritoSlice = createSlice({
  name: 'carrito',
  initialState: { lineas: [] as Linea[] },
  reducers: {
    anadir: (s, a: PayloadAction<string>) => { s.lineas.push({ id: a.payload, n: 1 }) },
  },
})

export const { anadir } = carritoSlice.actions
