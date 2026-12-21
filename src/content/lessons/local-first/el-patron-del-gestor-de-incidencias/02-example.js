// Reconstruccion ilustrativa del patron, no del codigo real
const reserva = new Map(); // uuid -> modelo observable

function leerIncidencia(uuid) {
  const m = reserva.get(uuid);
  if (!m) return null;
  if (!m.hidratado) hidratarDesdeBaseLocal(m); // las propiedades pesadas llegan tarde
  return m;
}
