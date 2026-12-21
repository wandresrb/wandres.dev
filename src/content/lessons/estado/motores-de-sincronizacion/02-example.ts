// Electric: una shape declara el subconjunto de una tabla que se sincroniza
const stream = new ShapeStream({
  url: 'https://api.ejemplo/v1/shape',
  params: { table: 'tareas', where: "proyecto_id = '42'" },
})
// el cliente lee de un store local que Electric mantiene al dia

// Zero: la consulta ES la unidad de sincronizacion; su resultado sigue vivo
const tareas = z.query.tarea
  .where('proyectoId', '=', '42')
  .where('completada', '=', false)
  .orderBy('creada', 'desc')
// el resultado se refresca solo cuando el servidor cambia
