export const usuarioAtom = atom(async (get) => {
  const id = get(usuarioIdAtom)
  const res = await fetch(`/api/usuarios/${id}`)
  return res.json()                    // el componente suspende hasta resolver
})
