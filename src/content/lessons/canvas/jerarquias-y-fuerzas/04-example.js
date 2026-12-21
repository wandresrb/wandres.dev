import { stratify } from 'd3-hierarchy';

const raiz = stratify()
  .id(d => d.codigo)
  .parentId(d => d.codigoPadre)(filas);
