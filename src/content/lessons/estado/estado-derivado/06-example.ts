// Fuente minima: entidades por id, mas los controles de vista
const estado = {
  porId: { 1: { id: 1, nombre: "Ada" }, 2: { id: 2, nombre: "Alan" } },
  orden: "nombre",
  seleccionadoId: 2,
};

// Todo lo demas se deriva de esa fuente, nunca se almacena
const lista = Object.values(estado.porId);
const ordenada = [...lista].sort(porCampo(estado.orden));
const seleccionado = estado.porId[estado.seleccionadoId] ?? null;
