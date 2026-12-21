// La lista de dependencias compara `todos` por referencia (Object.is)
const visibles = useMemo(() => todos.filter((t) => !t.done), [todos]);
// Si mutas `todos` in situ, la referencia no cambia: useMemo devuelve
// el resultado viejo y la interfaz muestra datos rancios.
