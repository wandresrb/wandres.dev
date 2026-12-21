import { atom } from 'jotai'

const usuarioIdAtom = atom('u-1')

const usuarioAtom = atom(async (get) => {
  const id = get(usuarioIdAtom)
  const res = await fetch(`/api/usuarios/${id}`)
  return res.json()
})

// un derivado sincrono puede leer un atomo async: get devuelve el valor ya resuelto
const nombreAtom = atom((get) => get(usuarioAtom).nombre)
