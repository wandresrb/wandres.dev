async function cargar(id: string) {
  const [perfil, posts] = await Promise.all([getPerfil(id), getPosts(id)]);
  return { perfil, posts }; // latencia = la mayor, no la suma
}
