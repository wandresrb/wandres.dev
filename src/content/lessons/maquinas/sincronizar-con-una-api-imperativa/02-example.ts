import { fromCallback } from 'xstate'

type Orden =
  | { type: 'cargar'; src: string }
  | { type: 'play' }
  | { type: 'pause' }
  | { type: 'buscar'; segundo: number }

export const medioReal = fromCallback<Orden, { el: HTMLVideoElement }>(
  ({ input, sendBack, receive }) => {
    const el = input.el

    const listo = () => sendBack({ type: 'PUEDE_REPRODUCIR' })
    const esperando = () => sendBack({ type: 'ESPERANDO_DATOS' })
    const sonando = () => sendBack({ type: 'DATOS_SUFICIENTES' })
    const detenido = () => sendBack({ type: 'PAUSA_CONFIRMADA' })
    const final = () => sendBack({ type: 'FIN' })
    const fallo = () =>
      sendBack({ type: 'FALLO', motivo: el.error?.message ?? 'medio no disponible' })

    el.addEventListener('canplay', listo)
    el.addEventListener('waiting', esperando)
    el.addEventListener('playing', sonando)
    el.addEventListener('pause', detenido)
    el.addEventListener('ended', final)
    el.addEventListener('error', fallo)

    receive((orden) => {
      switch (orden.type) {
        case 'cargar':
          el.src = orden.src
          el.load()
          break
        case 'play':
          void el.play().catch(fallo)
          break
        case 'pause':
          el.pause()
          break
        case 'buscar':
          el.currentTime = orden.segundo
          break
      }
    })

    return () => {
      el.removeEventListener('canplay', listo)
      el.removeEventListener('waiting', esperando)
      el.removeEventListener('playing', sonando)
      el.removeEventListener('pause', detenido)
      el.removeEventListener('ended', final)
      el.removeEventListener('error', fallo)
      el.pause()
      el.removeAttribute('src')
      el.load()
    }
  },
)
