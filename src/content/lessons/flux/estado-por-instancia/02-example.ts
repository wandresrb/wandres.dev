interface EstadoFormulario {
  valores: Record<string, unknown>
  errores: Record<string, string>
  enviando: boolean
  sucio: boolean
}

const slice = createSlice({
  name: 'formularios',
  initialState: { porClave: {} as Record<string, EstadoFormulario> },
  reducers: {
    abierto: {
      reducer: (s, a: PayloadAction<{ clave: string; inicial: EstadoFormulario }>) => {
        // Idempotente: reabrir no destruye el borrador que ya existia.
        if (!s.porClave[a.payload.clave]) s.porClave[a.payload.clave] = a.payload.inicial
      },
      prepare: (inicial: EstadoFormulario, clave = nanoid()) => ({ payload: { clave, inicial } }),
    },
    campoCambiado(s, a: PayloadAction<{ clave: string; campo: string; valor: unknown }>) {
      const f = s.porClave[a.payload.clave]
      if (!f) return               // instancia ya cerrada: ignorar, no crear
      f.valores[a.payload.campo] = a.payload.valor
      f.sucio = true
    },
    cerrado(s, a: PayloadAction<string>) {
      delete s.porClave[a.payload]  // la baja es explicita y local
    },
  },
})
