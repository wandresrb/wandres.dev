const resultados = createAsync(() => buscar(consulta()));

// resultados()        -> suspende en la carga y en cada recarga (fuera de transicion)
// resultados.latest   -> el valor anterior, sin suspender, mientras revalida
