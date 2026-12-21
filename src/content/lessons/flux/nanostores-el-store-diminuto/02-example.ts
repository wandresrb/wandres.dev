import { atom } from 'nanostores'

export const contador = atom(0)

contador.get()
contador.set(contador.get() + 1)

const cancelar = contador.subscribe((valor) => {
  console.log('nuevo valor', valor)
})
