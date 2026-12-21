import { fromCallback } from 'xstate'

const socket = fromCallback(
  ({ sendBack, receive, input }: { input: { url: string } }) => {
    const ws = new WebSocket(input.url)
    ws.onmessage = (e) => sendBack({ type: 'MENSAJE', datos: e.data })
    ws.onerror = () => sendBack({ type: 'CAIDA' })
    receive((evento) => {
      if (evento.type === 'ENVIAR') ws.send(evento.payload)
    })
    return () => ws.close()
  },
)
