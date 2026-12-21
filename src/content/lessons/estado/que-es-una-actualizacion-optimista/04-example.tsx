// Predecible: funcion pura del estado que ya tienes
function trasAlternar(post: Post): Post {
  return {
    ...post,
    meGusta: !post.meGusta,
    likes: post.likes + (post.meGusta ? -1 : 1),
  };
}

// Impredecible: el id real y la fecha de creacion los pone el servidor.
// No hay forma de calcularlos en el cliente, solo esperarlos.
// const creada = await api.crear(texto);
