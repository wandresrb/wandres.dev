-- Rompe la memoizacion: la lambda es nueva en cada dibujado
lazy (\t -> listaTareas model.filtro t) model.tareas

-- Rompe la memoizacion: el registro se construye aqui mismo
lazy panel { titulo = "Tareas", items = model.items }

-- Funciona: funcion con nombre y argumentos que vienen del modelo
lazy2 listaTareas model.filtro model.tareas
