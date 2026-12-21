export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Pedido'],
  endpoints: (b) => ({
    pedidos: b.query({ query: () => 'pedidos', providesTags: ['Pedido'] }),
    crearPedido: b.mutation({ query: (body) => ({ url: 'pedidos', method: 'POST', body }), invalidatesTags: ['Pedido'] }),
  }),
})
