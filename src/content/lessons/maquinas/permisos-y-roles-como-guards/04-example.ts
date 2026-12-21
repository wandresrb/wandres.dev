import { stateIn } from 'xstate'

PUBLICAR: {
  target: 'publicado',
  guard: and([
    stateIn({ sesion: 'autenticado' }),
    { type: 'tienePermiso', params: { clave: 'doc.publicar' } },
  ]),
},
