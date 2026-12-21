import { forceSimulation, forceManyBody, forceLink,
         forceCenter, forceCollide } from 'd3-force';

const sim = forceSimulation(nodos)
  .force('carga', forceManyBody().strength(-120))
  .force('enlace', forceLink(enlaces).id(d => d.id).distance(40))
  .force('centro', forceCenter(ancho / 2, alto / 2))
  .force('colision', forceCollide().radius(d => d.r + 2))
  .on('tick', dibujar);
