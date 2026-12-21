type Estado = { todos: { id: string; hecho: boolean }[] }

function reducer(estado: Estado, accion: any): Estado {
  switch (accion.type) {
    case 'todos/todoAgregado':
      return { ...estado, todos: [...estado.todos, accion.payload] }
    case 'todos/todoAlternado':
      return {
        ...estado,
        todos: estado.todos.map((t) =>
          t.id === accion.payload ? { ...t, hecho: !t.hecho } : t,
        ),
      }
    default:
      return estado // regla de oro: accion desconocida devuelve el estado intacto
  }
}
