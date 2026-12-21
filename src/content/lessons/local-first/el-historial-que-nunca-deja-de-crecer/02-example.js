// La cifra unica esconde tres leyes de crecimiento distintas
const estado = {
  valor:    { visible: 210_000 },        // crece con el contenido vigente
  lapidas:  { retiradas: 780_000 },      // crece con los borrados
  posicion: { elementos: 990_000 },      // crece con las inserciones
  grafo:    { ops: 1_100_000 },          // crece con toda la actividad
};

const pesos = Object.entries(estado).map(([k, v]) => [k, Object.values(v)[0]]);
// ordenar por peso antes de optimizar nada
pesos.sort((a, b) => b[1] - a[1]);
