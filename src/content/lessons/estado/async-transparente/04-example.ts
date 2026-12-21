// modelo de derivacion asincrona: se lee como si fuera sincrona
const usuario = createAsync(() => fetchUsuario(id()))
const pedidos = createAsync(() => fetchPedidos(usuario().id))
const total = () => pedidos().reduce((a, p) => a + p.importe, 0)
// ninguna de las tres ramifica sobre cargando
// la pendencia sube sola hasta la frontera que la maneja
