// forall u, existe s : sesion(u, s)
const todosTienenSesion = usuarios.every(u => sesiones.some(s => s.userId === u.id))

// existe s, forall u : sesion(u, s)  — una sola sesion para todos
const haySesionUniversal = sesiones.some(s => usuarios.every(u => s.userId === u.id))
