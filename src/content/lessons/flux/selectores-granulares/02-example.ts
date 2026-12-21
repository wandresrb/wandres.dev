// Grueso: cualquier cambio en el objeto usuario dispara render.
const usuario = useSelector((s: RootState) => s.usuario)
return <span>{usuario.nombre}</span>

// Minimo: solo un cambio de nombre dispara render.
const nombre = useSelector((s: RootState) => s.usuario.nombre)
return <span>{nombre}</span>
