import { scaleLinear, scaleBand } from 'd3-scale';
import { line, curveMonotoneX } from 'd3-shape';
import { extent, max } from 'd3-array';
import { format } from 'd3-format';

export function calcular(datos, { ancho, alto }) {
  const x = scaleLinear()
    .domain(extent(datos, d => d.fecha))
    .range([0, ancho]);

  const y = scaleLinear()
    .domain([0, max(datos, d => d.valor)])
    .nice()
    .range([alto, 0]);

  const fmt = format(',.0f');

  return {
    d: line().x(d => x(d.fecha)).y(d => y(d.valor)).curve(curveMonotoneX)(datos),
    marcasY: y.ticks(5).map(v => ({ y: y(v), texto: fmt(v) })),
    marcasX: x.ticks(6).map(v => ({ x: x(v), texto: String(v) })),
    ancho, alto,
  };
}
