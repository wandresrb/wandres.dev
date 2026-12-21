import { proxy, ref } from 'valtio'

const escena = proxy({
  camara: { x: 0, y: 0 },
  lienzo: ref(document.createElement('canvas')),
})

escena.camara.x += 10
