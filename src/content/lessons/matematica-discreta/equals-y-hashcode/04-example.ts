const clave = (u: { id: number }) => `u:${u.id}`
const m = new Map<string, { id: number }>()
const ana = { id: 1 }
m.set(clave(ana), ana)
ana.id = 2
m.get(clave(ana))   // undefined
m.size              // 1
