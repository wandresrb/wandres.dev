import { atom } from 'jotai'
import { loadable, unwrap } from 'jotai/utils'

// conserva el valor previo durante la recarga: sin parpadeo entre usuarios
const usuarioEstableAtom = unwrap(usuarioAtom, (previo) => previo)

// convierte la suspension en datos: estado explicito en lugar de excepcion
const usuarioCargableAtom = loadable(usuarioAtom)
