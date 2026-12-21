// CASCADA: posts no arranca hasta que usuario resuelve, porque su origen lo lee.
const [usuario] = createResource(() => props.id, cargarUsuario);
const [posts] = createResource(() => usuario()?.equipoId, cargarPosts);

// PARALELO: ambos parten de props.id y cargan a la vez.
const [usuario2] = createResource(() => props.id, cargarUsuario);
const [posts2] = createResource(() => props.id, cargarPostsDeUsuario);
