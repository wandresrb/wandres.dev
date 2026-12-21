import { atom, onMount } from 'nanostores'

export const reloj = atom(Date.now())

onMount(reloj, () => {
  const id = setInterval(() => reloj.set(Date.now()), 1000)
  return () => clearInterval(id)
})
