export const route = {
  preload: ({ params }) => {
    getUsuario(params.id);   // cabecera
    getPosts(params.id);     // cuerpo
    getSeguidores(params.id); // barra lateral
  },
} satisfies RouteDefinition;
