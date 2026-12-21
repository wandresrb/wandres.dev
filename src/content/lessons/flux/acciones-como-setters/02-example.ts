// Setters: el componente conoce la forma del estado y orquesta la secuencia.
dispatch(setCargando(true))
dispatch(setError(null))
const datos = await api.usuarios()
dispatch(setUsuarios(datos))
dispatch(setCargando(false))

// Eventos: el componente relata, el reducer decide la forma resultante.
dispatch(usuariosSolicitados())
const datos = await api.usuarios()
dispatch(usuariosRecibidos(datos))
