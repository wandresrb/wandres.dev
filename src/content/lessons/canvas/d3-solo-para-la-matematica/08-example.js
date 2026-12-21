import { scaleLinear, scaleLog, scaleTime, scaleBand } from 'd3-scale';

const ESCALAS = { lineal: scaleLinear, log: scaleLog, tiempo: scaleTime, banda: scaleBand };
const escala = (ESCALAS[tipo] ?? scaleLinear)();
