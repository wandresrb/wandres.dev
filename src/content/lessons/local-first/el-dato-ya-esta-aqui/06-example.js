// El contrato minimo, con las cuatro piezas que hacen falta
const cancelar = db.suscribir({
  sql: 'SELECT id, titulo FROM notas WHERE proyecto = ? ORDER BY creada DESC LIMIT 50',
  params: [7],
  onResultado(filas, version) {   // se invoca la primera vez y en cada cambio relevante
    almacen.set(filas, version);  // la proyeccion que la interfaz lee de forma sincrona
  },
});

// La pieza que casi nadie escribe el primer dia y que la leccion 5 convierte en obsesion
cancelar();
