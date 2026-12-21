const permisos = ['read', 'write', 'read']
const esperado = ['write', 'read']

JSON.stringify(permisos) === JSON.stringify(esperado)  // false
