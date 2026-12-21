// declarar en vez de implementar: la forma sustituye a la peticion
const misTareas = sync.shape({
  tabla: 'tareas',
  donde: { proyecto: proyectoId, archivada: false },
})

// leer es sincrono y local, no hay estado de carga en el camino feliz
const pendientes = misTareas.filter(t => !t.hecha)

// escribir es local primero; el motor propaga y reconcilia
misTareas.update(id, t => { t.hecha = true })
