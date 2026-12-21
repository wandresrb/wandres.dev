import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'

const doc = new Y.Doc()
const provider = new WebsocketProvider('wss://demo', 'sala-1', doc)

const texto = doc.getText('contenido')
texto.insert(0, 'Hola')          // edicion local mutable; se propaga sola

doc.on('update', (delta: Uint8Array) => {
  // delta binario y compacto: viaja solo el cambio, nunca el documento entero
})
