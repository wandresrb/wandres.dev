const sim = forceSimulation(nodos)
  .force('carga', forceManyBody().strength(-120))
  .force('enlace', forceLink(enlaces).id(d => d.id))
  .force('centro', forceCenter(ancho / 2, alto / 2))
  .stop();                       // no arranca el temporizador

for (let i = 0; i < 300; i++) sim.tick();   // 300 pasos de golpe

dibujar();                       // un solo dibujado, con la disposicion final
