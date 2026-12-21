const huella = (g: Map<string, Set<string>>) =>
  [...g.values()].map(s => s.size).sort((a, b) => a - b).join(',')

huella(g1) !== huella(g2)   // definitivo: no son isomorfos
huella(g1) === huella(g2)   // no concluye nada: hay que seguir mirando
