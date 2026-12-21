// Reconstruccion del patron de reincorporacion descrito por Notion
const aRefrescar = paginasSinConexion.filter(
  (p) => servidor.ultimaModificacion[p.id] > p.ultimaDescarga
);
