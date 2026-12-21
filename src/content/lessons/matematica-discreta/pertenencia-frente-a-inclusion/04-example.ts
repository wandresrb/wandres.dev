const permitidos = ['read', 'write']
const roles = ['read']

permitidos.includes(roles)                  // false. Siempre. Para cualquier entrada.
roles.every(r => permitidos.includes(r))    // true, que es lo que se quería preguntar
