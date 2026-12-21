// Ajustar la ventana de preparacion a lo que veia el autor del evento
function prepararPara(ev, estado) {
  for (const otro of estado.aplicadosEnPreparacion) {
    if (!esAncestroDe(otro, ev.padres)) retroceder(otro, estado);
  }
  for (const necesario of alcanzablesDesde(ev.padres)) {
    if (!estado.aplicadosEnPreparacion.has(necesario)) avanzar(necesario, estado);
  }
}
