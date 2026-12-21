// Comprobaciones rapidas antes de abrir ningun panel
await ciclo(10);

// A. Cuantas instancias vivas hay. En la consola de DevTools:
//    queryObjects(__app.PanelDeDetalle)
//    -> deberia mostrar 0 y muestra 10

// B. Cuantos escuchas de teclado hay en document:
//    getEventListeners(document).keydown?.length
//    -> deberia ser 0 o 1 y es 10

// C. Nodos separados alcanzables desde el ambito global
console.log('Historial acumulado:', __app.historialDePaneles.length);
console.log('Nodos separados en el historial:',
  __app.historialDePaneles.filter(p => !p.raiz.isConnected).length);
