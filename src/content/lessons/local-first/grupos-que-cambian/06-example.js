// Con orden causal no hay una epoca siguiente: hay varias, y todas son legitimas
const cabezas = [
  { epoca: 42, padre: 41, autor: 'ana',   op: 'anadir carla' },
  { epoca: 42, padre: 41, autor: 'bruno', op: 'quitar ana'   }
];
// Un servidor elegiria una. Sin servidor, el grupo se bifurca y hay que
// poder descifrar lo que se escribio en las dos ramas mientras duro la separacion.
