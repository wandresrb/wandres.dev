// La accion minima: solo un type.
{ type: 'contador/reiniciado' }

// Una accion con datos: el payload transporta lo que el reducer necesitara.
{ type: 'todos/todoAgregado', payload: { id: 't1', texto: 'leer a Elm' } }
