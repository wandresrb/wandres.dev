// Jazz: los datos son CoValues, CRDTs con permisos por grupo integrados
const lista = ListaDeTareas.create({ titulo: 'Compra' }, { owner: grupo })
lista.push(Tarea.create({ texto: 'Pan', hecha: false }, { owner: grupo }))
// el grupo decide quien lee y escribe; el sync y el cifrado van de fabrica
