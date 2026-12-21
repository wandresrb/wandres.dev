import { hierarchy, treemap, treemapSquarify } from 'd3-hierarchy';

const raiz = hierarchy(datos)          // envuelve el arbol en nodos de D3
  .sum(d => d.valor)                   // calcula el valor acumulado de cada rama
  .sort((a, b) => b.value - a.value);  // ordena los hermanos

treemap()
  .size([ancho, alto])
  .padding(2)
  .tile(treemapSquarify)
  .round(true)(raiz);                  // escribe x0, y0, x1, y1 en cada nodo

for (const nodo of raiz.leaves()) {
  ctx.fillStyle = color(nodo.parent.data.nombre);
  ctx.fillRect(nodo.x0, nodo.y0, nodo.x1 - nodo.x0, nodo.y1 - nodo.y0);
}
