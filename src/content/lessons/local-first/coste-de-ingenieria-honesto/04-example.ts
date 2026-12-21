// Lo que hay que ejercitar para una sola funcionalidad, en combinacion.
const dimensiones = {
  conectividad: ['con red', 'sin red', 'red intermitente', 'latencia alta'],
  replicas: [1, 2, 5],
  esquema: ['version actual', 'version anterior', 'mezcla'],
  pestanas: [1, 3],
  reloj: ['sincronizado', 'adelantado', 'atrasado'],
};
// 4 * 3 * 3 * 2 * 3 = 216 combinaciones por funcionalidad.
// Y ninguna de ellas es un test unitario: todas necesitan orquestacion.
