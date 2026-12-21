-- Falla: la lambda es nueva en cada dibujado
lazy (\ts -> panelTareas model.filtro ts) model.tareas

-- Falla: aplicar parcialmente construye un cierre nuevo
lazy (panelTareas model.filtro) model.tareas

-- Falla: el registro se construye aqui mismo
lazy panel { titulo = "Tareas", items = model.items }

-- Falla: la lista es nueva aunque su contenido sea igual
lazy panelTareas (List.filter .activa model.tareas)

-- Funciona: funcion del modulo y argumentos tomados del modelo
lazy2 panelTareas model.filtro model.tareas
