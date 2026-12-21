import { extent, bin, rollup, bisector, fsum } from 'd3-array';

extent(datos, d => d.valor);              // [min, max] en una pasada
bin().thresholds(20)(valores);            // histograma: bins con x0, x1
rollup(datos, v => v.length, d => d.pais); // agrupar y agregar, devuelve un Map
bisector(d => d.fecha).left;              // busqueda binaria sobre array ordenado
fsum(valores);                            // suma sin error acumulado de coma flotante
