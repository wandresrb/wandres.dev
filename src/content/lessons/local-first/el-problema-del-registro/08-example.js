// El molde. Las lecciones 2 y 3 son dos rellenos distintos de estas tres ranuras
function definirRegistro({ enriquecer, supremo, proyectar }) {
  return {
    asignar: (contexto, valor) => enriquecer(contexto, valor),
    fusionar: (a, b) => supremo(a, b),
    leer: (estado) => proyectar(estado),
  };
}
