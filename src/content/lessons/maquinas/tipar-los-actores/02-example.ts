import { setup, assign, fromPromise } from 'xstate'

type Perfil = { id: string; nombre: string; plan: 'libre' | 'pro' }

const cargarPerfil = fromPromise(
  // la anotacion del input es la unica declaracion manual del contrato
  async ({ input }: { input: { usuarioId: string; incluirPlan: boolean } }): Promise<Perfil> => {
    const r = await fetch(`/api/perfil/${input.usuarioId}?plan=${input.incluirPlan}`)
    if (!r.ok) throw new Error('perfil no disponible')
    return r.json() as Promise<Perfil>
  },
)

const sesion = setup({
  types: {
    context: {} as { usuarioId: string; perfil: Perfil | null; error: string | null },
    events: {} as { type: 'CARGAR' } | { type: 'REINTENTAR' },
  },
  actors: { cargarPerfil },
}).createMachine({
  context: { usuarioId: 'u-1', perfil: null, error: null },
  initial: 'inactivo',
  states: {
    inactivo: { on: { CARGAR: 'cargando' } },
    cargando: {
      invoke: {
        src: 'cargarPerfil',
        // el input DEBE encajar con la anotacion: falta un campo y no compila
        input: ({ context }) => ({ usuarioId: context.usuarioId, incluirPlan: true }),
        onDone: {
          target: 'listo',
          // event.output es Perfil, deducido del tipo de retorno del actor
          actions: assign({ perfil: ({ event }) => event.output }),
        },
        onError: 'fallo',
      },
    },
    listo: {},
    fallo: { on: { REINTENTAR: 'cargando' } },
  },
})
