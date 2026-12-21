import { setup, assign, and, or, not } from 'xstate'

export const documento = setup({
  types: {
    context: {} as { permisos: ReadonlySet<string>; autor: string; yo: string },
    events: {} as
      | { type: 'EDITAR' } | { type: 'ENVIAR_A_REVISION' }
      | { type: 'APROBAR' } | { type: 'PUBLICAR' }
      | { type: 'PERMISOS_CAMBIADOS'; permisos: string[] },
  },
  guards: {
    tienePermiso: ({ context }, params: { clave: string }) => context.permisos.has(params.clave),
    esAutor: ({ context }) => context.autor === context.yo,
  },
}).createMachine({
  id: 'documento',
  initial: 'borrador',
  context: { permisos: new Set(), autor: '', yo: '' },
  on: {
    PERMISOS_CAMBIADOS: { actions: assign({ permisos: ({ event }) => new Set(event.permisos) }) },
  },
  states: {
    borrador: {
      on: {
        EDITAR: {
          guard: or(['esAutor', { type: 'tienePermiso', params: { clave: 'doc.editar.ajeno' } }]),
        },
        ENVIAR_A_REVISION: { target: 'enRevision', guard: 'esAutor' },
      },
    },
    enRevision: {
      on: {
        APROBAR: {
          target: 'aprobado',
          guard: and([{ type: 'tienePermiso', params: { clave: 'doc.aprobar' } }, not('esAutor')]),
        },
        EDITAR: { target: 'borrador', guard: { type: 'tienePermiso', params: { clave: 'doc.devolver' } } },
      },
    },
    aprobado: {
      on: {
        PUBLICAR: { target: 'publicado', guard: { type: 'tienePermiso', params: { clave: 'doc.publicar' } } },
      },
    },
    publicado: { type: 'final' },
  },
})
