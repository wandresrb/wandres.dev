// Lo que hay que resolver en cualquier renderer, por trivial que parezca.
const responsabilidades = [
  'creacion y actualizacion de buffers de vertices e indices',
  'carga de texturas con espacios de color, mipmaps y filtrado',
  'compilacion, enlazado y cache de programas por permutacion',
  'cache de estado para evitar cambios redundantes',
  'jerarquia de transformaciones y actualizacion de matrices',
  'matrices de proyeccion y descarte por frustum',
  'ordenacion de opacos y de transparentes',
  'sombras con sus mapas, sesgos y filtrado',
  'iluminacion basada en imagen con su prefiltrado',
  'gestion de color de entrada y de salida',
  'redimensionado, pixel ratio y perdida de contexto',
  'liberacion explicita de recursos de GPU',
];

console.log(`Tareas que asume una biblioteca madura: ${responsabilidades.length}`);
