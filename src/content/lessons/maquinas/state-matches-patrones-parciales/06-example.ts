// Con un nodo paralelo llamado editor y dos regiones, formato y guardado:
s.matches({ editor: { formato: 'negrita' } })                   // una region
s.matches({ editor: { formato: 'negrita', guardado: 'sucio' } }) // AMBAS a la vez

// La notacion de punto no puede expresar la conjuncion anterior:
s.matches('editor.formato.negrita') && s.matches('editor.guardado.sucio')
