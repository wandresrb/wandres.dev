// El universo es exactamente lo que devuelve cargarUsuarios(),
// y la negacion de abajo no significa nada mas alla de eso.
const universo = await cargarUsuarios({ cuenta, pagina: 1 })
const activos = new Set(sesiones.map((s) => s.usuarioId))
const inactivos = universo.filter((u) => !activos.has(u.id))
