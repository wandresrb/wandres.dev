// WATERFALL de datos: posts NO depende de perfil, pero lo espera
async function cargar(id: string) {
  const perfil = await getPerfil(id);   // primero esto...
  const posts = await getPosts(id);      // ...y solo despues esto
  return { perfil, posts };              // latencia = perfil + posts
}
