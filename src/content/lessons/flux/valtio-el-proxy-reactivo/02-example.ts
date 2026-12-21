import { proxy } from 'valtio'

export const estado = proxy({ contador: 0, usuario: { nombre: 'Ada' } })

// Mutas directamente, en cualquier funcion, sin ceremonia:
estado.contador += 1
estado.usuario.nombre = 'Grace'
