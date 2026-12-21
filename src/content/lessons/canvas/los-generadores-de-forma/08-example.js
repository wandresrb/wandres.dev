import { arc, pie } from 'd3-shape';

const generador = arc()
  .innerRadius(60)        // 0 para un sector macizo, mayor que 0 para un anillo
  .outerRadius(120)
  .padAngle(0.02)         // separacion entre sectores, en radianes
  .cornerRadius(3);

const sectores = pie()
  .value(d => d.total)
  .sort(null)             // conserva el orden del array
  (datos);

// sectores[0] = { data, value, index, startAngle, endAngle, padAngle }
const d = generador(sectores[0]);
