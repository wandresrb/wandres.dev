const REDACTADO = '[redactado]'

const sanearAccion = (accion) =>
  accion.type === 'sesion/entrar'
    ? { ...accion, payload: { ...accion.payload, token: REDACTADO } }
    : accion

const sanearEstado = (estado) => ({
  ...estado,
  sesion: { ...estado.sesion, token: REDACTADO },
  perfil: { ...estado.perfil, email: REDACTADO, telefono: REDACTADO },
})

export const store = configureStore({
  reducer: raiz,
  devTools: import.meta.env.DEV && {
    name: 'panel',
    actionSanitizer: sanearAccion,
    stateSanitizer: sanearEstado,
  },
})
