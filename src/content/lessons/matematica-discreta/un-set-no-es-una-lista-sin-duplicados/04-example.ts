const clave = (u: { tipo: string; id: number }) => `${u.tipo}:${u.id}`
const porClave = new Map(usuarios.map(u => [clave(u), u]))
const unicos = [...porClave.values()]
