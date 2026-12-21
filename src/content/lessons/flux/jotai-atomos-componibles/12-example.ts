import { atomFamily } from 'jotai/utils'

export const tareaAtom = atomFamily((id: string) =>
  atom(async (get) => {
    const res = await fetch(`/api/tareas/${id}`)
    return res.json()
  }),
)
