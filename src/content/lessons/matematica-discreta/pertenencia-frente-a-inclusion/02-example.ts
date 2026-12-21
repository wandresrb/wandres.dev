const permitidos = new Set(['read', 'write'])
const roles = new Set(['read'])

const pertenece = permitidos.has('read')                    // elemento contra conjunto
const incluido = [...roles].every(r => permitidos.has(r))   // conjunto contra conjunto
