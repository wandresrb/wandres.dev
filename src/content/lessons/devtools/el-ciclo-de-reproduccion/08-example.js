// Verificacion: el criterio es cero, no "menos que antes"
await ciclo(20);
// En la consola de DevTools:
//   queryObjects(__app.PanelDeDetalle)  -> 0 o 1, no 20
//   getEventListeners(document).keydown  -> undefined o 1
console.log('Entradas vivas en el historial:', __app.historialDePaneles.filter(r => r.deref()).length);
