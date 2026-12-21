import { line, area, curveMonotoneX } from 'd3-shape';

const linea = line()
  .x(d => x(d.fecha))
  .y(d => y(d.valor))
  .defined(d => d.valor != null)
  .curve(curveMonotoneX);

const d = linea(datos);   // "M12,300L34,280L56,291..."
ruta.setAttribute('d', d);
