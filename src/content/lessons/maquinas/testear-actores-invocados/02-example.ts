import { setup, fromPromise, fromCallback, createActor, waitFor } from 'xstate'

export const perfil = setup({
  types: { context: {} as { id: string; usuario: Usuario | null; error: unknown } },
  actors: {
    cargarUsuario: fromPromise(async ({ input }: { input: { id: string } }) => {
      const res = await fetch(`/api/users/${input.id}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return (await res.json()) as Usuario
    }),
  },
}).createMachine({ /* estados inactivo, cargando, exito, fallo */ })
