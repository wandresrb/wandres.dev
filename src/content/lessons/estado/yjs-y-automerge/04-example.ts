import { WebsocketProvider } from 'y-websocket'

provider.awareness.setLocalState({ usuario: 'Ada', cursor: 42 })
provider.awareness.on('change', () => {
  const presentes = provider.awareness.getStates() // quien esta y donde mira
})
