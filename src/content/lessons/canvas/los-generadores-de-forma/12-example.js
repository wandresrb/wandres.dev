import { stack, stackOffsetExpand, stackOrderInsideOut } from 'd3-shape';

const apilado = stack()
  .keys(['norte', 'sur', 'este'])
  .offset(stackOffsetExpand)      // normaliza cada columna a 1: apilado al 100%
  .order(stackOrderInsideOut)     // orden que minimiza el zigzag
  (datos);
