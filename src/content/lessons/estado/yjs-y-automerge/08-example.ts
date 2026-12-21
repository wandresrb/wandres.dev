// dos replicas editaron por separado; merge las reconcilia sin arbitro
let miDoc = Automerge.change(base, (d) => { d.items.push('pan') })
let suDoc = Automerge.change(base, (d) => { d.items.push('huevos') })
miDoc = Automerge.merge(miDoc, suDoc)   // ahora contiene pan y huevos, converge
