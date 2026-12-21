// Un solo cambio, tres recursos que dependen de él:
const [perfil] = createResource(id, obtenerPerfil);
const [posts]  = createResource(id, obtenerPosts);
const [amigos] = createResource(id, obtenerAmigos);

// startTransition espera a los TRES antes de comprometer nada:
startTransition(() => setId(2)); // perfil, posts y amigos cambian juntos
