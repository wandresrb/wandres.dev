import { map, deepMap } from 'nanostores'

export const perfil = map({ nombre: 'Ada', ciudad: 'Londres', activo: true })

perfil.setKey('ciudad', 'Cambridge')
perfil.set({ nombre: 'Grace', ciudad: 'Nueva York', activo: false })

export const ajustes = deepMap({
  notificaciones: { correo: true, push: false },
})

ajustes.setKey('notificaciones.push', true)
