// Cada replica respeta la invariante por separado; la mezcla no la respeta
const aforo = 1;
const A = { reservas: new Set(["ana"]) };  // A veia 1 plaza libre, la ocupa
const B = { reservas: new Set(["luis"]) }; // B veia 1 plaza libre, la ocupa

const mezclado = { reservas: new Set([...A.reservas, ...B.reservas]) };
mezclado.reservas.size > aforo; // true: dos reservas para una plaza

// No hay funcion de mezcla que lo evite: la informacion que faltaba
// no estaba en ninguno de los dos estados cuando cada uno decidio.
