import { next as Automerge } from '@automerge/automerge'

let doc = Automerge.init<{ items: string[] }>()
doc = Automerge.change(doc, (d) => { d.items = [] })     // API inmutable
doc = Automerge.change(doc, (d) => { d.items.push('leche') })

const historia = Automerge.getHistory(doc)   // cada cambio queda registrado
const binario = Automerge.save(doc)          // codificacion columnar compacta
