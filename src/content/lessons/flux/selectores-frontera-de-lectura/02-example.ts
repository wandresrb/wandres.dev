// Acoplado: el componente conoce tres niveles de la forma interna.
const nombre = useSelector((s: RootState) => s.usuarios.entidades[id].perfil.nombre)

// Desacoplado: el componente pide un dato; el selector conoce la forma.
const nombre = useSelector((s: RootState) => selectNombreUsuario(s, id))

// El selector vive junto al slice y es lo unico que cambia si la forma cambia.
export const selectNombreUsuario = (s: RootState, id: string) =>
  s.usuarios.entidades[id]?.perfil.nombre ?? "desconocido"
