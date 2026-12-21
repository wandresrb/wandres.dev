// Costura del formulario: el borrador es del cliente, la verdad es del servidor.
const borradores = createSlice({
  name: 'borradores',
  initialState: {} as Record<string, Pedido>,
  reducers: {
    abrir: (s, a: PayloadAction<Pedido>) => { s[a.payload.id] = a.payload },
    editar: (s, a: PayloadAction<Parcial>) => { Object.assign(s[a.payload.id], a.payload.cambios) },
    descartar: (s, a: PayloadAction<string>) => { delete s[a.payload] },
  },
})

// El envio es el unico punto donde el borrador se convierte en verdad.
const guardar = api.injectEndpoints({
  endpoints: (b) => ({
    guardarPedido: b.mutation({
      query: (p: Pedido) => ({ url: `/pedidos/${p.id}`, method: 'PUT', body: p }),
      invalidatesTags: (_r, _e, p) => [{ type: 'Pedido', id: p.id }, { type: 'Pedido', id: 'LISTA' }],
    }),
  }),
})
