// Descarga desde varias fuentes: cada trozo se valida por separado
async function traer(nombresDeBloque, fuentes) {
  return Promise.all(nombresDeBloque.map((n, i) =>
    obtener(n, rotar(fuentes, i))     // reparto por trozo, sin negociar nada
  ));
}
