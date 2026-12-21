// El stack de ayer: pedir, esperar, cachear, invalidar a mano
const { data, isLoading, error } = useQuery(['tareas'], () =>
  fetch('/api/tareas').then((r) => r.json())
)

// El stack de manana: declaras lo que quieres; el motor lo mantiene vivo
const tareas = useQuery(z.query.tarea.where('activa', '=', true))
// sin isLoading perpetuo, sin invalidar: la consulta local ya esta fresca
