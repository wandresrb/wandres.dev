const porUsuario = new Map<string, number>()
for (const e of eventos) porUsuario.set(e.usuario, (porUsuario.get(e.usuario) ?? 0) + 1)

const suma = [...porUsuario.values()].reduce((a, b) => a + b, 0)
// suma === eventos.length si y solo si ninguna fila se perdio al agrupar
