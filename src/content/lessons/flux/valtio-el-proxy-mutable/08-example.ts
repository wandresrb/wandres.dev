import { proxy } from 'valtio'

export const sesion = proxy({ usuario: null as string | null, cargando: false })

export async function iniciar(correo: string) {
  sesion.cargando = true
  try {
    sesion.usuario = await autenticar(correo)
  } finally {
    sesion.cargando = false
  }
}
