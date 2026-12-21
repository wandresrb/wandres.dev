// sin batching: cinco propagaciones independientes
setAbierto(true)      // recorre su cono
setSeleccion(id)      // recorre su cono, que solapa con el anterior
setContador(n + 1)    // recorre su cono
setError(null)        // recorre su cono
setFiltro("todos")    // recorre su cono
// coste: suma de los cinco conos, nodos compartidos recalculados cinco veces

// con batching: una sola propagacion
batch(() => {
  setAbierto(true); setSeleccion(id); setContador(n + 1)
  setError(null);   setFiltro("todos")
})
// coste: union de los cinco conos, cada nodo recalculado una vez
