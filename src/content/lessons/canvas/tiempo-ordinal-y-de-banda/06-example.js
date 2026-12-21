const fmt = new Intl.DateTimeFormat('es-ES', { month: 'short' });
const fmtAnio = new Intl.DateTimeFormat('es-ES', { month: 'short', year: 'numeric' });

function etiquetar(fecha, anterior) {
  const cambiaAnio = !anterior || fecha.getFullYear() !== anterior.getFullYear();
  return (cambiaAnio ? fmtAnio : fmt).format(fecha);
}
