import { persistentAtom, persistentMap } from '@nanostores/persistent'

export const tema = persistentAtom<'claro' | 'oscuro'>('tema', 'claro')

export const carrito = persistentMap<Record<string, string>>('carrito:', {}, {
  encode: JSON.stringify,
  decode: JSON.parse,
})
