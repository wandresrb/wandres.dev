// Requisito: todo usuario activo tiene alguna sesion vigente.
const cumple = usuarios.every(u => !u.activo || sesionesDe(u).some(s => s.vigente))

// Su negacion: el usuario activo cuyas sesiones han caducado todas.
const contraejemplo = usuarios.find(u => u.activo && sesionesDe(u).every(s => !s.vigente))
