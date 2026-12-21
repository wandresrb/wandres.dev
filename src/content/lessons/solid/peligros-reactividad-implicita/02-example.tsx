// createStore: el censo de escrituras es buscable
setStore("usuario", "nombre", "Ada");   // grep setStore -> todas las mutaciones

// createMutable: la escritura se camufla entre asignaciones cualesquiera
state.usuario.nombre = "Ada";           // indistinguible de mutar un objeto local
