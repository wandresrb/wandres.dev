import { atom } from 'nanostores'

export const tema = atom<'claro' | 'oscuro'>('claro')

export function alternarTema() {
  tema.set(tema.get() === 'claro' ? 'oscuro' : 'claro')
}

const cancelar = tema.subscribe((valor) => console.log('tema', valor))
