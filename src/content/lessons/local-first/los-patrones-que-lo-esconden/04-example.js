// El indicador no informa de la operacion: informa de una sospecha
let visible = false;
const t = setTimeout(() => { visible = true; pintarIndicador(); }, umbral);

operacion().finally(() => {
  clearTimeout(t);              // si llego antes del umbral, nunca se vio
  if (visible) ocultarIndicador();
});
