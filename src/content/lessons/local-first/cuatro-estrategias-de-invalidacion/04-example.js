// La escritura informa; el motor ya sabe que toco
const tablasEscritas = new Set(['notas', 'etiquetas_nota']);

// La consulta declara; se extrae del plan, no se escribe a mano
suscripcion.tablasLeidas = new Set(['notas', 'proyectos']);

const afectada = [...suscripcion.tablasLeidas].some((t) => tablasEscritas.has(t));
if (afectada) reejecutar(suscripcion);
